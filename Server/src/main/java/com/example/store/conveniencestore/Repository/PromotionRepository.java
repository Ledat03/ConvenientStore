package com.example.store.conveniencestore.Repository;

import com.example.store.conveniencestore.Domain.Category;
import com.example.store.conveniencestore.Domain.Promotion;
import com.example.store.conveniencestore.Domain.PromotionCategory;
import jakarta.persistence.LockModeType;
import jakarta.transaction.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.security.core.parameters.P;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PromotionRepository extends JpaRepository<Promotion,Long>, JpaSpecificationExecutor<Promotion> {
    Promotion findByCouponId(long couponId);
    Promotion findByCode(String code);
    Promotion findByCouponCategories(PromotionCategory couponCategory);
    void deleteByCouponId(long couponId);
    List<Promotion> findAll(Specification<Promotion> specification);
    Promotion save(Promotion promotion);
    Page<Promotion> findAll(Specification<Promotion> specification, Pageable pageable);
    @Modifying
    @Query("UPDATE Promotion p SET p.usedCount = p.usedCount + 1 WHERE p.couponId = :id and p.usedCount < p.usageLimit")
    int decreaseUsage(@Param("id") Long promotionId);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query(" SELECT p FROM Promotion p WHERE p.couponId = :id")
    Optional<Promotion> findByIdForUpdate(
            @Param("id") long id
    );

}
