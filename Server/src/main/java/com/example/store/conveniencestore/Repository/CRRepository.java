package com.example.store.conveniencestore.Repository;

import com.example.store.conveniencestore.Domain.CheckoutRequest;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface CRRepository extends JpaRepository<CheckoutRequest, String> {
    @Query(" SELECT COALESCE(MAX(cr.cartVersion), 0) FROM CheckoutRequest cr WHERE cr.cartId = :cartId")
    int findMaxCartVersion(
            @Param("cartId") long cartId
    );

    @Modifying
    @Query("UPDATE CheckoutRequest cr SET cr.cartVersion = cr.cartVersion + 1 WHERE cr.checkoutId = :checkoutId")
    int increaseCartVersion(@Param("checkoutId") String checkoutId);
    CheckoutRequest save(CheckoutRequest checkoutRequest);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<CheckoutRequest> findCheckoutRequestByCheckoutId(String checkoutRequestUUID);

    @Modifying
    @Query("DELETE CheckoutRequest cr where cr.cartId = :cartId and cr.orderId IS NULL")
    void deleteAllByCartId(@Param("cartId") long cartId);
}
