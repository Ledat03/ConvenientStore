package com.example.store.conveniencestore.DTO;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
@JsonIgnoreProperties({"productId", "unitPrice"})
public class OrderItemDTO {
    @Positive
    private long variantId;
    @Positive
    private int quantity;
}