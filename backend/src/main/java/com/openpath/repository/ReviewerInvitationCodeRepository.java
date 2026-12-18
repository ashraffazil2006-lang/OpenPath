package com.openpath.repository;

import com.openpath.entity.ReviewerInvitationCode;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

/**
 * Data access for reviewer invitation codes.
 */
public interface ReviewerInvitationCodeRepository extends JpaRepository<ReviewerInvitationCode, Long> {

    /**
     * Locks the matching row while a registration is in progress.
     * This prevents two people from using the same single-use code at the same time.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select invitation from ReviewerInvitationCode invitation where invitation.codeHash = :codeHash")
    Optional<ReviewerInvitationCode> findByCodeHashForUpdate(@Param("codeHash") String codeHash);
}
