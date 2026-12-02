package com.example.store.conveniencestore.Domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AccessLevel;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "checkout_requests",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_checkout_cart_version",
                columnNames = {"checkout_id" , "user_id", "cart_id", "cart_version"}
        )
)
@Data
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CheckoutRequest {

    @Id
    @Column(name = "checkout_id", length = 36, nullable = false, updatable = false)
    private String checkoutId;

    @Column(name = "user_id", nullable = false, updatable = false)
    private long userId;

    @Column(name = "cart_id", nullable = false, updatable = false)
    private long cartId;

    @Column(name = "cart_version", nullable = false, updatable = false)
    private long cartVersion;

    @Column(name = "request_hash", length = 64)
    private String requestHash;

    @Column(name = "order_id")
    private Long orderId;

    @Column(name = "response_status")
    private Integer responseStatus;

    @Column(name = "response_body", columnDefinition = "TEXT")
    private String responseBody;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public CheckoutRequest(long userId, long cartId, long cartVersion) {
        this.checkoutId = UUID.randomUUID().toString();
        this.userId = userId;
        this.cartId = cartId;
        this.cartVersion = cartVersion;
    }

    @PrePersist
    private void setCreatedAt() {
        this.createdAt = Instant.now();
    }

    public boolean isCompleted() {
        return orderId != null;
    }

    public void complete(
            String requestHash,
            long orderId,
            int responseStatus,
            String responseBody
    ) {
        if (isCompleted()) {
            throw new IllegalStateException("Checkout has already been completed.");
        }

        this.requestHash = requestHash;
        this.orderId = orderId;
        this.responseStatus = responseStatus;
        this.responseBody = responseBody;
    }
}