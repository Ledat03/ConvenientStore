package com.example.store.conveniencestore.Repository;

import com.example.store.conveniencestore.Domain.Delivery;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DeliveryRepository extends JpaRepository<Delivery,Long> {
    Delivery findByDeliveryId(long deliveryId);
    Delivery save(Delivery delivery);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT d FROM Delivery d WHERE d.deliveryId = :id")
    Optional<Delivery> findByIdForUpdate(
            @Param("id") Long id
    );
}
