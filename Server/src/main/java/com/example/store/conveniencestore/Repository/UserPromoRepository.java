package com.example.store.conveniencestore.Repository;

import com.example.store.conveniencestore.Domain.Promotion;
import com.example.store.conveniencestore.Domain.PromotionUser;
import com.example.store.conveniencestore.Domain.User;
import lombok.NonNull;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserPromoRepository extends JpaRepository<PromotionUser, Long> {
    PromotionUser findById(long id);
    PromotionUser save(@NonNull PromotionUser promotionUser);
    int countByPromotionAndUser(Promotion promotion, User user);
}
