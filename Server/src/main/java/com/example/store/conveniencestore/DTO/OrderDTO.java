package com.example.store.conveniencestore.DTO;
import com.example.store.conveniencestore.Domain.Order;
import com.example.store.conveniencestore.EnumType.PaymentMethod;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

import java.util.List;

@Data
@JsonIgnoreProperties({"userId", "payTotal"})
public class OrderDTO {
    @NotNull
    private String checkoutId;
    @NotNull
    private String receiverName;
    private String receiverAddress;
    private String deliveryPhone;
    private String deliveryMethod;
    @NotNull
    private PaymentMethod paymentMethod;
    @PositiveOrZero
    private Long promotionId;
    @NotEmpty
    private List<@NotNull @Valid OrderItemDTO> items;

}