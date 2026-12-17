package com.openpath.service;

import com.openpath.dto.AccessibilityReviewRequest;
import com.openpath.dto.AccessibilityReviewResponse;
import com.openpath.dto.BookmarkResponse;
import com.openpath.dto.PagedResponse;
import com.openpath.dto.RecommendedResourceResponse;
import com.openpath.dto.ResourceDetailResponse;
import com.openpath.dto.ResourceRequest;
import com.openpath.dto.ResourceResponse;
import com.openpath.entity.AccessibilityReview;
import com.openpath.entity.Bookmark;
import com.openpath.entity.LearnerPreference;
import com.openpath.entity.LearningResource;
import com.openpath.entity.ResourceView;
import com.openpath.entity.User;
import com.openpath.enums.ChecklistStatus;
import com.openpath.enums.DifficultyLevel;
import com.openpath.enums.NotificationType;
import com.openpath.enums.ResourceFormat;
import com.openpath.enums.ResourceStatus;
import com.openpath.enums.Role;
import com.openpath.exception.BusinessRuleException;
import com.openpath.exception.ConflictException;
import com.openpath.exception.ForbiddenOperationException;
import com.openpath.exception.ResourceNotFoundException;
import com.openpath.repository.AccessibilityReviewRepository;
import com.openpath.repository.BookmarkRepository;
import com.openpath.repository.LearningResourceRepository;
import com.openpath.repository.ResourceViewRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Handles resource submission, reviewer accessibility verification,
 * personalized discovery, recommendations, views, and bookmarks.
 */
@Service
public class ResourceService {

    private final LearningResourceRepository resourceRepository;
    private final AccessibilityReviewRepository reviewRepository;
    private final BookmarkRepository bookmarkRepository;
    private final ResourceViewRepository viewRepository;
    private final LearnerPreferenceService preferenceService;
    private final NotificationService notificationService;

    public ResourceService(
            LearningResourceRepository resourceRepository,
            AccessibilityReviewRepository reviewRepository,
            BookmarkRepository bookmarkRepository,
            ResourceViewRepository viewRepository,
            LearnerPreferenceService preferenceService,
            NotificationService notificationService
    ) {
        this.resourceRepository = resourceRepository;
        this.reviewRepository = reviewRepository;
        this.bookmarkRepository = bookmarkRepository;
        this.viewRepository = viewRepository;
        this.preferenceService = preferenceService;
        this.notificationService = notificationService;
    }

    @Transactional
    public ResourceResponse submitResource(ResourceRequest request, User contributor) {
        validateResourceUrl(request.resourceUrl());

        LearningResource resource = new LearningResource();
        applyResourceFields(resource, request);
        resource.setContributor(contributor);
        resource.setStatus(ResourceStatus.PENDING_REVIEW);
        resource.setPublished(false);

        LearningResource saved = resourceRepository.save(resource);
        return toResponse(saved, false);
    }

    @Transactional
    public ResourceResponse updateAndResubmit(Long resourceId, ResourceRequest request, User contributor) {
        LearningResource resource = findResource(resourceId);

        if (!resource.getContributor().getId().equals(contributor.getId())) {
            throw new ForbiddenOperationException("You can only edit resources that you submitted.");
        }

        validateResourceUrl(request.resourceUrl());
        applyResourceFields(resource, request);

        // Any edit resets publication and sends the resource back to the review queue.
        resource.setStatus(ResourceStatus.PENDING_REVIEW);
        resource.setPublished(false);

        LearningResource saved = resourceRepository.save(resource);
        return toResponse(saved, false);
    }

    @Transactional(readOnly = true)
    public List<ResourceResponse> getMySubmissions(User contributor) {
        List<LearningResource> list = resourceRepository.findByContributorIdOrderByUpdatedAtDesc(contributor.getId());
        List<ResourceResponse> result = new ArrayList<>();
        for (LearningResource r : list) {
            result.add(toResponse(r, false));
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<ResourceResponse> getPendingReviewQueue() {
        List<LearningResource> list = resourceRepository.findByStatusOrderByCreatedAtAsc(ResourceStatus.PENDING_REVIEW);
        List<ResourceResponse> result = new ArrayList<>();
        for (LearningResource r : list) {
            result.add(toResponse(r, false));
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<ResourceResponse> getReviewQueueByStatus(ResourceStatus status) {
        List<LearningResource> list;
        if (status == null) {
            list = resourceRepository.findByStatusInOrderByUpdatedAtAsc(
                    List.of(ResourceStatus.PENDING_REVIEW, ResourceStatus.CHANGES_REQUESTED));
        } else {
            list = resourceRepository.findByStatusOrderByCreatedAtAsc(status);
        }
        List<ResourceResponse> result = new ArrayList<>();
        for (LearningResource r : list) {
            result.add(toResponse(r, false));
        }
        return result;
    }

    @Transactional
    public AccessibilityReviewResponse reviewResource(Long resourceId, AccessibilityReviewRequest request, User reviewer) {
        LearningResource resource = findResource(resourceId);

        if (resource.getContributor().getId().equals(reviewer.getId())) {
            throw new ForbiddenOperationException("Contributors cannot review or approve their own resources.");
        }

        if (request.decision() == ResourceStatus.PENDING_REVIEW) {
            throw new BusinessRuleException("Review decision must be APPROVED, CHANGES_REQUESTED, or REJECTED.");
        }

        if (request.decision() == ResourceStatus.APPROVED) {
            if (!request.metadataComplete()) {
                throw new BusinessRuleException("Cannot approve and publish before metadata completeness is verified.");
            }
            if (request.accessibleFormatStatus() == ChecklistStatus.NO) {
                throw new BusinessRuleException("Cannot publish a resource whose document format is marked inaccessible.");
            }
            resource.setPublished(true);
            resource.setStatus(ResourceStatus.APPROVED);
        } else {
            if (request.feedback() == null || request.feedback().isBlank()) {
                throw new BusinessRuleException("Feedback is required when requesting corrections or rejecting a resource.");
            }
            resource.setPublished(false);
            resource.setStatus(request.decision());
        }

        LocalDateTime now = LocalDateTime.now();
        resource.setReviewer(reviewer);
        resource.setReviewerFeedback(request.feedback() != null ? request.feedback().trim() : null);
        resource.setReviewedAt(now);
        resourceRepository.save(resource);

        AccessibilityReview review = new AccessibilityReview();
        review.setResource(resource);
        review.setReviewer(reviewer);
        review.setMetadataComplete(request.metadataComplete());
        review.setCaptionsStatus(request.captionsStatus());
        review.setTranscriptsStatus(request.transcriptsStatus());
        review.setKeyboardNavigationStatus(request.keyboardNavigationStatus());
        review.setAltTextStatus(request.altTextStatus());
        review.setColorContrastStatus(request.colorContrastStatus());
        review.setAccessibleFormatStatus(request.accessibleFormatStatus());
        review.setDecision(request.decision());
        review.setFeedback(request.feedback() != null ? request.feedback().trim() : null);
        review.setReviewedAt(now);

        AccessibilityReview savedReview = reviewRepository.save(review);

        // Notify the contributor about the review outcome.
        NotificationType notificationType;
        String title;
        String message;
        if (request.decision() == ResourceStatus.APPROVED) {
            notificationType = NotificationType.RESOURCE_APPROVED;
            title = "Resource approved and published";
            message = "Your resource \"" + resource.getTitle() + "\" passed accessibility verification and is now live.";
        } else if (request.decision() == ResourceStatus.CHANGES_REQUESTED) {
            notificationType = NotificationType.CHANGES_REQUESTED;
            title = "Corrections requested for your resource";
            message = "Reviewer requested updates on \"" + resource.getTitle() + "\": " + resource.getReviewerFeedback();
        } else {
            notificationType = NotificationType.RESOURCE_REJECTED;
            title = "Resource submission rejected";
            message = "Your submission \"" + resource.getTitle() + "\" was rejected: " + resource.getReviewerFeedback();
        }
        notificationService.createNotification(resource.getContributor(), title, message, notificationType, resource.getId());

        return toReviewResponse(savedReview);
    }

    @Transactional(readOnly = true)
    public List<AccessibilityReviewResponse> getReviewHistoryForResource(Long resourceId, User currentUser) {
        LearningResource resource = findResource(resourceId);
        if (!resource.isPublished()
                && currentUser.getRole() != Role.REVIEWER
                && !resource.getContributor().getId().equals(currentUser.getId())) {
            throw new ForbiddenOperationException("You do not have permission to view review history for this resource.");
        }

        List<AccessibilityReview> reviews = reviewRepository.findByResourceIdOrderByReviewedAtDesc(resourceId);
        List<AccessibilityReviewResponse> list = new ArrayList<>();
        for (AccessibilityReview review : reviews) {
            list.add(toReviewResponse(review));
        }
        return list;
    }

    @Transactional(readOnly = true)
    public PagedResponse<ResourceResponse> searchApprovedResources(
            String q,
            String topic,
            String language,
            DifficultyLevel difficulty,
            ResourceFormat format,
            Integer maxDuration,
            Integer maxFileSizeKb,
            boolean lowBandwidthOnly,
            boolean requireCaptions,
            boolean requireTranscripts,
            boolean requireKeyboardNav,
            Double minRating,
            String sortBy,
            int page,
            int size,
            User currentUser
    ) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 50);

        Sort sort = buildSort(sortBy);
        Pageable pageable = PageRequest.of(safePage, safeSize, sort);

        Page<LearningResource> resultPage = resourceRepository.searchApprovedResources(
                q != null ? q.trim() : null,
                topic != null ? topic.trim() : null,
                normalizeLanguageFilter(language),
                difficulty,
                format,
                maxDuration,
                maxFileSizeKb,
                lowBandwidthOnly,
                requireCaptions,
                requireTranscripts,
                requireKeyboardNav,
                minRating,
                pageable
        );

        Set<Long> bookmarkedIds = loadBookmarkedIds(currentUser);
        List<ResourceResponse> content = new ArrayList<>();
        for (LearningResource r : resultPage.getContent()) {
            content.add(toResponse(r, bookmarkedIds.contains(r.getId())));
        }

        return new PagedResponse<>(
                content,
                resultPage.getNumber(),
                resultPage.getSize(),
                resultPage.getTotalElements(),
                resultPage.getTotalPages()
        );
    }

    @Transactional(readOnly = true)
    public List<RecommendedResourceResponse> getRecommendations(User learner) {
        LearnerPreference pref = preferenceService.getReadOnlyEntity(learner);
        List<LearningResource> approved = resourceRepository.findByPublishedTrueOrderByAverageRatingDescCreatedAtDesc();
        Set<Long> bookmarkedIds = loadBookmarkedIds(learner);

        List<RecommendedResourceResponse> scored = new ArrayList<>();
        for (LearningResource resource : approved) {
            List<String> reasons = new ArrayList<>();
            int score = 0;

            if (pref.getPreferredLanguage() != null
                    && resource.getLanguage().equalsIgnoreCase(pref.getPreferredLanguage())) {
                score += 35;
                reasons.add("Matches your preferred language (" + resource.getLanguage() + ")");
            }
            if (pref.getPreferredDifficulty() != null
                    && resource.getDifficultyLevel() == pref.getPreferredDifficulty()) {
                score += 20;
                reasons.add("Matches your " + resource.getDifficultyLevel().name().toLowerCase() + " level");
            }
            if (pref.getPreferredFormat() != null
                    && resource.getFormat() == pref.getPreferredFormat()) {
                score += 15;
                reasons.add("Available in your preferred format (" + resource.getFormat().name().replace('_', ' ') + ")");
            }
            if (resource.isLowBandwidthFriendly()) {
                if (pref.isLowBandwidthOnly()) {
                    score += 25;
                    reasons.add("Low-bandwidth friendly as requested");
                } else {
                    score += 10;
                    reasons.add("Works smoothly on low-bandwidth connections");
                }
            }
            if (pref.isRequireCaptions() && resource.isHasCaptions()) {
                score += 10;
                reasons.add("Includes captions");
            }
            if (pref.isRequireTranscripts() && resource.isHasTranscript()) {
                score += 10;
                reasons.add("Includes transcript");
            }
            if (pref.isRequireKeyboardNav() && resource.isKeyboardNavigable()) {
                score += 10;
                reasons.add("Keyboard navigable");
            }
            if (resource.getAverageRating() >= 4.0 && resource.getRatingCount() > 0) {
                score += 10;
                reasons.add("Highly rated by learners (" + String.format("%.1f", resource.getAverageRating()) + "/5)");
            }

            if (reasons.isEmpty()) {
                reasons.add("Verified accessible resource in " + resource.getTopic());
                score = 5;
            }

            scored.add(new RecommendedResourceResponse(
                    toResponse(resource, bookmarkedIds.contains(resource.getId())),
                    score,
                    reasons
            ));
        }

        scored.sort(Comparator.comparingInt(RecommendedResourceResponse::matchScore).reversed());
        if (scored.size() > 6) {
            return new ArrayList<>(scored.subList(0, 6));
        }
        return scored;
    }

    @Transactional
    public ResourceDetailResponse getResourceDetail(Long resourceId, User currentUser) {
        LearningResource resource = findResource(resourceId);

        boolean isOwner = resource.getContributor().getId().equals(currentUser.getId());
        boolean isReviewer = currentUser.getRole() == Role.REVIEWER;

        if (!resource.isPublished() && !isOwner && !isReviewer) {
            throw new ForbiddenOperationException("This resource has not been approved and published yet.");
        }

        // Record view event only when the resource is published (separate from completion).
        if (resource.isPublished()) {
            ResourceView view = new ResourceView();
            view.setResource(resource);
            view.setViewer(currentUser);
            viewRepository.save(view);
        }

        boolean bookmarked = bookmarkRepository.existsByLearnerIdAndResourceId(currentUser.getId(), resourceId);
        AccessibilityReviewResponse latestReview = reviewRepository
                .findTopByResourceIdOrderByReviewedAtDesc(resourceId)
                .map(this::toReviewResponse)
                .orElse(null);

        List<LearningResource> sameTopic = resourceRepository
                .findByPublishedTrueAndTopicIgnoreCaseAndIdNot(resource.getTopic(), resourceId);
        Set<Long> bookmarkedIds = loadBookmarkedIds(currentUser);
        List<ResourceResponse> alternatives = new ArrayList<>();
        for (LearningResource alt : sameTopic) {
            // Prioritize beginner or alternative-format/low-bandwidth resources first.
            if (alt.getDifficultyLevel() == DifficultyLevel.BEGINNER || alt.isLowBandwidthFriendly()) {
                alternatives.add(toResponse(alt, bookmarkedIds.contains(alt.getId())));
            }
        }
        for (LearningResource alt : sameTopic) {
            if (alternatives.size() >= 4) {
                break;
            }
            boolean alreadyAdded = false;
            for (ResourceResponse added : alternatives) {
                if (added.id().equals(alt.getId())) {
                    alreadyAdded = true;
                    break;
                }
            }
            if (!alreadyAdded) {
                alternatives.add(toResponse(alt, bookmarkedIds.contains(alt.getId())));
            }
        }

        return new ResourceDetailResponse(toResponse(resource, bookmarked), latestReview, alternatives);
    }

    @Transactional
    public BookmarkResponse addBookmark(Long resourceId, User learner) {
        LearningResource resource = findResource(resourceId);
        if (!resource.isPublished() || resource.getStatus() != ResourceStatus.APPROVED) {
            throw new BusinessRuleException("Only approved and published resources can be bookmarked.");
        }
        if (bookmarkRepository.existsByLearnerIdAndResourceId(learner.getId(), resourceId)) {
            throw new ConflictException("Resource is already bookmarked.");
        }

        Bookmark bookmark = new Bookmark();
        bookmark.setLearner(learner);
        bookmark.setResource(resource);
        Bookmark saved = bookmarkRepository.save(bookmark);

        return new BookmarkResponse(saved.getId(), toResponse(resource, true), saved.getCreatedAt());
    }

    @Transactional
    public void removeBookmark(Long resourceId, User learner) {
        Bookmark bookmark = bookmarkRepository.findByLearnerIdAndResourceId(learner.getId(), resourceId)
                .orElseThrow(() -> new ResourceNotFoundException("Bookmark not found for this resource."));
        bookmarkRepository.delete(bookmark);
    }

    @Transactional(readOnly = true)
    public List<BookmarkResponse> getMyBookmarks(User learner) {
        List<Bookmark> bookmarks = bookmarkRepository.findByLearnerIdOrderByCreatedAtDesc(learner.getId());
        List<BookmarkResponse> responses = new ArrayList<>();
        for (Bookmark b : bookmarks) {
            responses.add(new BookmarkResponse(b.getId(), toResponse(b.getResource(), true), b.getCreatedAt()));
        }
        return responses;
    }

    public LearningResource findResource(Long resourceId) {
        return resourceRepository.findById(resourceId)
                .orElseThrow(() -> new ResourceNotFoundException("Resource not found with id: " + resourceId));
    }

    public ResourceResponse toResponse(LearningResource r, boolean bookmarked) {
        long views = viewRepository.countByResourceId(r.getId());
        return new ResourceResponse(
                r.getId(),
                r.getTitle(),
                r.getDescription(),
                r.getTopic(),
                r.getLanguage(),
                r.getDifficultyLevel(),
                r.getFormat(),
                r.getEstimatedDurationMinutes(),
                r.getResourceUrl(),
                r.getFileSizeKb(),
                r.isLowBandwidthFriendly(),
                r.isHasCaptions(),
                r.isHasTranscript(),
                r.isKeyboardNavigable(),
                r.isAltTextProvided(),
                r.isReadableContrast(),
                r.isAccessibleFormat(),
                r.getAccessibilityNotes(),
                r.getContentLicense(),
                r.getStatus(),
                r.isPublished(),
                r.getContributor().getName(),
                r.getContributor().getId(),
                r.getReviewer() != null ? r.getReviewer().getName() : null,
                r.getReviewerFeedback(),
                r.getReviewedAt(),
                r.getAverageRating(),
                r.getRatingCount(),
                bookmarked,
                views,
                r.getCreatedAt(),
                r.getUpdatedAt()
        );
    }

    private AccessibilityReviewResponse toReviewResponse(AccessibilityReview review) {
        return new AccessibilityReviewResponse(
                review.getId(),
                review.getResource().getId(),
                review.getResource().getTitle(),
                review.getReviewer().getName(),
                review.isMetadataComplete(),
                review.getCaptionsStatus(),
                review.getTranscriptsStatus(),
                review.getKeyboardNavigationStatus(),
                review.getAltTextStatus(),
                review.getColorContrastStatus(),
                review.getAccessibleFormatStatus(),
                review.getDecision(),
                review.getFeedback(),
                review.getReviewedAt()
        );
    }

    private void applyResourceFields(LearningResource resource, ResourceRequest request) {
        resource.setTitle(request.title().trim());
        resource.setDescription(request.description().trim());
        resource.setTopic(request.topic().trim());
        resource.setLanguage(request.language().trim());
        resource.setDifficultyLevel(request.difficultyLevel());
        resource.setFormat(request.format());
        resource.setEstimatedDurationMinutes(request.estimatedDurationMinutes());
        resource.setResourceUrl(request.resourceUrl().trim());
        resource.setFileSizeKb(request.fileSizeKb());
        resource.setLowBandwidthFriendly(request.lowBandwidthFriendly());
        resource.setHasCaptions(request.hasCaptions());
        resource.setHasTranscript(request.hasTranscript());
        resource.setKeyboardNavigable(request.keyboardNavigable());
        resource.setAltTextProvided(request.altTextProvided());
        resource.setReadableContrast(request.readableContrast());
        resource.setAccessibleFormat(request.accessibleFormat());
        resource.setAccessibilityNotes(request.accessibilityNotes() != null ? request.accessibilityNotes().trim() : null);
        resource.setContentLicense(request.contentLicense() != null ? request.contentLicense().trim() : "Open Educational Resource / Link Only");
    }

    private void validateResourceUrl(String rawUrl) {
        String url = rawUrl.trim();
        // Allow bundled copyright-free sample files under /samples/ as well as http(s) URLs.
        if (url.startsWith("/samples/") && !url.contains("..")) {
            return;
        }
        try {
            URI uri = URI.create(url);
            String scheme = uri.getScheme();
            if (scheme == null || (!scheme.equalsIgnoreCase("http") && !scheme.equalsIgnoreCase("https"))
                    || uri.getHost() == null || uri.getHost().isBlank()) {
                throw new BusinessRuleException("Resource URL must be a valid http:// or https:// web address.");
            }
        } catch (IllegalArgumentException exception) {
            throw new BusinessRuleException("Resource URL is not valid.");
        }
    }

    private Sort buildSort(String sortBy) {
        if ("rating".equalsIgnoreCase(sortBy)) {
            return Sort.by(Sort.Order.desc("averageRating"), Sort.Order.desc("createdAt"));
        }
        if ("duration".equalsIgnoreCase(sortBy)) {
            return Sort.by(Sort.Order.asc("estimatedDurationMinutes"), Sort.Order.desc("createdAt"));
        }
        if ("title".equalsIgnoreCase(sortBy)) {
            return Sort.by(Sort.Order.asc("title"));
        }
        return Sort.by(Sort.Order.desc("createdAt"));
    }

    private Set<Long> loadBookmarkedIds(User user) {
        Set<Long> ids = new HashSet<>();
        if (user == null) {
            return ids;
        }
        List<Bookmark> bookmarks = bookmarkRepository.findByLearnerIdOrderByCreatedAtDesc(user.getId());
        for (Bookmark b : bookmarks) {
            ids.add(b.getResource().getId());
        }
        return ids;
    }

    private String normalizeLanguageFilter(String rawLanguage) {
        if (rawLanguage == null || rawLanguage.isBlank()) {
            return null;
        }
        String clean = rawLanguage.trim();
        return switch (clean.toLowerCase(java.util.Locale.ROOT)) {
            case "te" -> "Telugu";
            case "hi" -> "Hindi";
            case "en" -> "English";
            case "ta" -> "Tamil";
            case "kn" -> "Kannada";
            case "ml" -> "Malayalam";
            case "mr" -> "Marathi";
            case "bn" -> "Bengali";
            default -> clean;
        };
    }
}
