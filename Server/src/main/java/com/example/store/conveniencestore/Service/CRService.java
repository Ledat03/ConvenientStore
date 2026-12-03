package com.example.store.conveniencestore.Service;

import com.example.store.conveniencestore.DTO.OrderDTO;
import com.example.store.conveniencestore.Domain.Cart;
import com.example.store.conveniencestore.Domain.CheckoutRequest;
import com.example.store.conveniencestore.Domain.RestResponse;
import com.example.store.conveniencestore.Domain.User;
import com.example.store.conveniencestore.Repository.CRRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Service;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Arrays;
import java.util.HexFormat;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CRService {
    private final UserService userService;
    private final CartService cartService;
    private final CRRepository crRepository;
    private final ObjectMapper objectMapper;
    @Transactional
    public RestResponse<Object> createCheckoutRes(String email){
        User user = userService.findByEmail(email);
        if(user==null) return RestResponse.error(404,"User not found");
        Cart cart = cartService.getUserCart(user.getId());
        if(cart==null) return RestResponse.error(404,"Cart not found");
        int cartVersion = crRepository.findMaxCartVersion(user.getCart().getId());
        CheckoutRequest checkoutRequest = new CheckoutRequest(user.getId(),cart.getId(), cartVersion + 1);
        crRepository.save(checkoutRequest);
        return RestResponse.ok(201,checkoutRequest.getCheckoutId());
    }
    @Transactional
    public RestResponse<Object> increaseVersion(String checkoutId){
        Optional<CheckoutRequest> UUID = crRepository.findCheckoutRequestByCheckoutId(checkoutId);
        if(UUID.isPresent()) {
            int updateState = crRepository.increaseCartVersion(checkoutId);
            if(updateState!=1) return RestResponse.error(404,"can't increase Cart version");
            return RestResponse.ok(200,updateState);
        }
        return RestResponse.error(404,"Request not found");
    }
    public CheckoutRequest getCheckoutRequestByUUID(String uuid){
        return crRepository.findCheckoutRequestByCheckoutId(uuid).orElse(null);
    }
    public CheckoutRequest saveCR(CheckoutRequest checkoutRequest){
        return crRepository.save(checkoutRequest);
    }
    public void deleteAllByCartId(long cartId){
        crRepository.deleteAllByCartId(cartId);
    }
    public String hashCheckoutRes(OrderDTO  orderDTO) {
       try {
           byte[] payload = objectMapper.writeValueAsBytes(orderDTO);
           byte[] digest = MessageDigest.getInstance("SHA-256").digest(payload);
           return HexFormat.of().formatHex(digest);
       } catch (JsonProcessingException | NoSuchAlgorithmException e) {
           throw new IllegalStateException("Cannot compute checkout request hash", e);
       }
    }
}
