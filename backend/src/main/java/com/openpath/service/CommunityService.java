package com.openpath.service;

import com.openpath.dto.AdoptStudyPlanRequest;
import com.openpath.dto.LearningExperienceRequest;
import com.openpath.dto.LearningExperienceResponse;
import com.openpath.dto.StudyGoalRequest;
import com.openpath.dto.StudyGoalResponse;
import com.openpath.entity.ExperienceBookmark;
import com.openpath.entity.HelpfulVote;
import com.openpath.entity.LearningExperience;
import com.openpath.entity.User;
import com.openpath.exception.ResourceNotFoundException;
import com.openpath.repository.ExperienceBookmarkRepository;
import com.openpath.repository.HelpfulVoteRepository;
import com.openpath.repository.LearningExperienceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Community Learning Experiences service including "Use This Study Plan" adoption
 * into the learner's personal Study Planner.
 */
@Service
public class CommunityService {

    private final LearningExperienceRepository experienceRepository;
    private final HelpfulVoteRepository helpfulVoteRepository;
    private final ExperienceBookmarkRepository bookmarkRepository;
    private final StudyPlannerService studyPlannerService;

    public CommunityService(
            LearningExperienceRepository experienceRepository,
            HelpfulVoteRepository helpfulVoteRepository,
            ExperienceBookmarkRepository bookmarkRepository,
            StudyPlannerService studyPlannerService
    ) {
        this.experienceRepository = experienceRepository;
        this.helpfulVoteRepository = helpfulVoteRepository;
        this.bookmarkRepository = bookmarkRepository;
        this.studyPlannerService = studyPlannerService;
    }

    @Transactional
    public LearningExperienceResponse shareExperience(LearningExperienceRequest request, User author) {
        LearningExperience exp = new LearningExperience();
        exp.setAuthor(author);
        exp.setTopic(request.topic().trim());
        exp.setTitle(request.title().trim());
        exp.setInitialLevel(request.initialLevel());
        exp.setStudyDurationDays(request.studyDurationDays());
        exp.setDailyStudyHours(request.dailyStudyHours());
        exp.setDailyScheduleSummary(request.dailyScheduleSummary().trim());
        exp.setTutorialMinutes(request.tutorialMinutes());
        exp.setPracticeMinutes(request.practiceMinutes());
        exp.setProjectMinutes(request.projectMinutes());
        exp.setRevisionMinutes(request.revisionMinutes());
        exp.setWhatLearned(request.whatLearned().trim());
        exp.setResourcesUsed(request.resourcesUsed().trim());
        exp.setLearningTechniques(request.learningTechniques().trim());
        exp.setTipsAndTricks(trimOrNull(request.tipsAndTricks()));
        exp.setCommonMistakes(trimOrNull(request.commonMistakes()));
        exp.setPracticeStrategies(trimOrNull(request.practiceStrategies()));
        exp.setProjectExperience(trimOrNull(request.projectExperience()));
        exp.setSelfReportedAchievement(trimOrNull(request.selfReportedAchievement()));

        LearningExperience saved = experienceRepository.save(exp);
        return toResponse(saved, author);
    }

    @Transactional(readOnly = true)
    public List<LearningExperienceResponse> searchExperiences(String topic, String q, User currentUser) {
        List<LearningExperience> list = experienceRepository.searchVisible(
                topic != null ? topic.trim() : null,
                q != null ? q.trim() : null
        );
        List<LearningExperienceResponse> responses = new ArrayList<>();
        for (LearningExperience exp : list) {
            responses.add(toResponse(exp, currentUser));
        }
        return responses;
    }

    @Transactional
    public LearningExperienceResponse toggleHelpful(Long experienceId, User learner) {
        LearningExperience exp = findVisibleExperience(experienceId);
        Optional<HelpfulVote> existing = helpfulVoteRepository.findByExperienceIdAndLearnerId(experienceId, learner.getId());
        if (existing.isPresent()) {
            helpfulVoteRepository.delete(existing.get());
            exp.setHelpfulCount(Math.max(0, exp.getHelpfulCount() - 1));
        } else {
            HelpfulVote vote = new HelpfulVote();
            vote.setExperience(exp);
            vote.setLearner(learner);
            helpfulVoteRepository.save(vote);
            exp.setHelpfulCount(exp.getHelpfulCount() + 1);
        }
        LearningExperience saved = experienceRepository.save(exp);
        return toResponse(saved, learner);
    }

    @Transactional
    public LearningExperienceResponse toggleBookmark(Long experienceId, User learner) {
        LearningExperience exp = findVisibleExperience(experienceId);
        Optional<ExperienceBookmark> existing = bookmarkRepository.findByExperienceIdAndLearnerId(experienceId, learner.getId());
        if (existing.isPresent()) {
            bookmarkRepository.delete(existing.get());
        } else {
            ExperienceBookmark bm = new ExperienceBookmark();
            bm.setExperience(exp);
            bm.setLearner(learner);
            bookmarkRepository.save(bm);
        }
        return toResponse(exp, learner);
    }

    @Transactional
    public StudyGoalResponse adoptStudyPlan(Long experienceId, AdoptStudyPlanRequest request, User learner) {
        LearningExperience exp = findVisibleExperience(experienceId);

        int totalSource = exp.getTutorialMinutes() + exp.getPracticeMinutes()
                + exp.getProjectMinutes() + exp.getRevisionMinutes();
        if (totalSource <= 0) {
            totalSource = 180;
        }

        // Scale the shared study plan proportions to the learner's chosen dailyMinutes.
        int daily = request.dailyMinutes();
        int tut = Math.max(10, (int) Math.round(daily * (exp.getTutorialMinutes() / (double) totalSource)));
        int prac = Math.max(0, (int) Math.round(daily * (exp.getPracticeMinutes() / (double) totalSource)));
        int proj = Math.max(0, (int) Math.round(daily * (exp.getProjectMinutes() / (double) totalSource)));
        int rev = Math.max(0, daily - (tut + prac + proj));

        LocalDate start = request.startDate();
        LocalDate end = start.plusDays(request.durationDays() - 1L);

        StudyGoalRequest goalRequest = new StudyGoalRequest(
                exp.getTopic(),
                "Adopted Plan: " + exp.getTitle(),
                null,
                start,
                end,
                end,
                daily,
                tut,
                prac,
                proj,
                rev,
                request.preferredDays(),
                true
        );

        return studyPlannerService.createGoal(goalRequest, learner);
    }

    private LearningExperience findVisibleExperience(Long experienceId) {
        LearningExperience exp = experienceRepository.findById(experienceId)
                .orElseThrow(() -> new ResourceNotFoundException("Learning experience not found."));
        if (exp.isHidden()) {
            throw new ResourceNotFoundException("This learning experience is no longer available.");
        }
        return exp;
    }

    private String trimOrNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    private LearningExperienceResponse toResponse(LearningExperience exp, User user) {
        boolean voted = user != null && helpfulVoteRepository.existsByExperienceIdAndLearnerId(exp.getId(), user.getId());
        boolean bookmarked = user != null && bookmarkRepository.existsByExperienceIdAndLearnerId(exp.getId(), user.getId());
        return new LearningExperienceResponse(
                exp.getId(),
                exp.getAuthor().getId(),
                exp.getAuthor().getName(),
                exp.getTopic(),
                exp.getTitle(),
                exp.getInitialLevel(),
                exp.getStudyDurationDays(),
                exp.getDailyStudyHours(),
                exp.getDailyScheduleSummary(),
                exp.getTutorialMinutes(),
                exp.getPracticeMinutes(),
                exp.getProjectMinutes(),
                exp.getRevisionMinutes(),
                exp.getWhatLearned(),
                exp.getResourcesUsed(),
                exp.getLearningTechniques(),
                exp.getTipsAndTricks(),
                exp.getCommonMistakes(),
                exp.getPracticeStrategies(),
                exp.getProjectExperience(),
                exp.getSelfReportedAchievement(),
                true,
                exp.getHelpfulCount(),
                voted,
                bookmarked,
                exp.getCreatedAt()
        );
    }
}
