package com.example.store.conveniencestore.Service;

import com.example.store.conveniencestore.DTO.OrderDTO;
import com.example.store.conveniencestore.DTO.OrderItemDTO;
import com.example.store.conveniencestore.DTO.PaymentDTO;
import com.example.store.conveniencestore.DTO.Response.ResDeliveryDTO;
import com.example.store.conveniencestore.DTO.Response.ResOrderDTO;
import com.example.store.conveniencestore.Domain.*;
import com.example.store.conveniencestore.EnumType.DeliveryStatus;
import com.example.store.conveniencestore.EnumType.PaymentMethod;
import com.example.store.conveniencestore.EnumType.TransactionStatus;
import com.example.store.conveniencestore.Repository.*;
import com.example.store.conveniencestore.VNPay.Config;
import jakarta.mail.MessagingException;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Isolation;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.io.UnsupportedEncodingException;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.*;
import java.math.RoundingMode;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
@Service
@RequiredArgsConstructor
public class OrderService {
    private final OrderItemRepository orderItemRepository;
    private final OrderRepository orderRepository;
    private final DeliveryRepository deliveryRepository;
    private final PaymentRepository paymentRepository;
    private final ProductService productService;
    private final PromotionService promotionService;
    private final UserService userService;
    private final GmailService gmailService;
    private final CartService cartService;
    private final VNPayService vNPayService;
    private final UserPromoRepository userPromoRepository;
    private final CRService crService;

    public Delivery getDeliveryById(Long deliveryId) {
        return deliveryRepository.findByDeliveryId(deliveryId);
    }
    public Order saveOrder(Order order) {
        return orderRepository.save(order);
    }
    public Delivery saveDelivery(Delivery delivery) {
        return deliveryRepository.save(delivery);
    }
    public OrderItem saveOrderItem(OrderItem orderItem) {
        return orderItemRepository.save(orderItem);
    }
    public Payment savePayment(Payment payment) {
        return paymentRepository.save(payment);
    }
    public Payment findbyTransactionId(String transactionId) {
        return  paymentRepository.findByTransactionId(transactionId);
    }
    public List<Order> findAll() {
        return orderRepository.findAll();
    }
    public Payment findbyPaymentId(long paymentId) {
        return paymentRepository.findById(paymentId);
    }
    public List<Order> findAllByUserId(long id) {
        return orderRepository.findByUser_Id(id);
    }
    public Order findbyOrderId(long orderId) {
        return orderRepository.findById(orderId);
    }
    public void deleteOrder(Order order) {
        orderRepository.deleteById(order.getId());
    }
    public Page<Order> getOrdersByFilter(String name , LocalDateTime now,LocalDateTime past, DeliveryStatus deliveryStatus, TransactionStatus paymentStatus, Pageable pageable) {
           return orderRepository.getOrdersByNameAndDateAndStateAndPaymentStatus(name,now,past,deliveryStatus,paymentStatus,pageable);
    }
    private record CheckoutLine(
            ProductVariant variant,
            int quantity,
            BigDecimal total
    ) {}


    private List<CheckoutLine> loadCheckoutLines(List<OrderItemDTO> items) {
        List<CheckoutLine> lines = new ArrayList<>();
        Set<Long> seenVariants = new HashSet<>();
        if (items == null || items.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Order items must not be empty."
            );
        }

        for (OrderItemDTO item : items) {
            if (!seenVariants.add(item.getVariantId())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Variant is duplicated."
                );
            }

            if (item.getQuantity() <= 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Quantity must be greater than zero."
                );
            }
            ProductVariant variant =
                    productService.findProductVariantById(item.getVariantId());

            if (variant == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Variant not found."
                );
            }

            if (variant.getStock() < item.getQuantity()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT, "Not enough stock."
                );
            }
            double price = variant.getSalePrice() == 0
                    ? variant.getPrice()
                    : variant.getSalePrice();

            if (!Double.isFinite(price) || price <= 0) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT, "variant price is invalid."
                );
            }

            BigDecimal unitPrice =
                    BigDecimal.valueOf(price).setScale(0, RoundingMode.HALF_UP);
            BigDecimal lineTotal =
                    unitPrice.multiply(BigDecimal.valueOf(item.getQuantity()));

            lines.add(new CheckoutLine(variant,item.getQuantity(), lineTotal));

        }
        return lines.stream().sorted(Comparator.comparingLong(line -> line.variant.getVariantId())).toList();
    }

    private OrderItem createOrderItem(Order order, CheckoutLine line) {
        OrderItem item = new OrderItem();
        item.setOrder(order);
        item.setProduct(line.variant().getProduct());
        item.setProductVariant(line.variant());
        item.setQuantity(line.quantity());
        item.setTotalPrice(line.total().doubleValue());
        return saveOrderItem(item);
    }

    private Payment createPayment(
            Order order,
            PaymentMethod method,
            BigDecimal total
    ) {
        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setPaymentMethod(method);
        payment.setAmount(total);
        payment.setPaymentStatus(TransactionStatus.PENDING);
        payment.setTransactionId(Config.getRandomNumber(8));
        return savePayment(payment);
    }

    public RestResponse<Object> findOrdersByUserId(long userId,String principal) {
        List<Order> orders = findAllByUserId(userId);
        User user = userService.findById(userId);
        if(!user.getEmail().equalsIgnoreCase(principal)) {
            return RestResponse.error(404,"Authentication didn't match");
        }
        List<ResOrderDTO> orderDTOList = orders.stream().map(ResOrderDTO::new).toList();
        return RestResponse.ok(200,orderDTOList);
    }

    @Transactional(rollbackFor = Exception.class, isolation = Isolation.READ_COMMITTED)
    public RestResponse<String> handleAddOrder(
            OrderDTO dto,
            String buyerEmail,
            HttpServletRequest request
    ) throws UnsupportedEncodingException, MessagingException {
        User user = userService.findByEmail(buyerEmail.toLowerCase(Locale.ROOT));
        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Account isn't exist !."
            );
        }

        CheckoutRequest checkoutRequest = crService.getCheckoutRequestByUUID(dto.getCheckoutId());
        if(checkoutRequest == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Checkout request not found."
            );

        }
        if (checkoutRequest.getUserId() != user.getId()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You don't have permission to access this checkout."
            );
        }
        String requestHash = crService.hashCheckoutRes(dto);
        if (checkoutRequest.isCompleted()) {
            if (!requestHash.equals(checkoutRequest.getRequestHash())) {
                return RestResponse.error(
                        409,
                        "Checkout ID was already used with a different payload."
                );
            }

            return RestResponse.ok(
                    checkoutRequest.getResponseStatus(),
                    checkoutRequest.getResponseBody()
            );
        }
        List<CheckoutLine> lines = loadCheckoutLines(dto.getItems());
        BigDecimal subtotal = lines.stream()
                .map(CheckoutLine::total)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Promotion promotion = loadPromotion(dto.getPromotionId());
        BigDecimal discount = calculateDiscount(promotion, user, lines);
        BigDecimal total = subtotal.subtract(discount);

        if (total.compareTo(new BigDecimal("99999999.99")) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Total price of order is exceeded !."
            );
        }

        if (dto.getPaymentMethod() == PaymentMethod.E_WALLET
                && total.signum() == 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Order with 0 price can't be paid with VNPay!."
            );
        }

        Order order = new Order();
        order.setUser(user);
        order.setTotal(total.doubleValue());
        saveOrder(order);
        Delivery delivery = createDelivery(dto, order);

        List<OrderItem> orderItems = new ArrayList<>();
        for (CheckoutLine line : lines) {
            productService.decreaseVariantStock(line.variant.getVariantId(),line.quantity);
            orderItems.add(createOrderItem(order, line));
        }

        Payment payment = createPayment(order, dto.getPaymentMethod(), total);
        order.setDelivery(delivery);
        order.setPayment(payment);
        saveOrder(order);

        if (promotion != null) {
            promotionService.decreaseUsage(promotion.getCouponId());
            createPromotionUser(user, promotion);
        }

        String paymentUrl = dto.getPaymentMethod() == PaymentMethod.E_WALLET
                ? vNPayService.createPaymentURL(request, payment, delivery, user)
                : null;
        int responseStatus = paymentUrl == null ? 202 : 201;
        String responseBody = paymentUrl == null
                ? "Order is on progress"
                : paymentUrl;
        checkoutRequest.complete(requestHash,order.getId(),responseStatus,responseBody);
        crService.saveCR(checkoutRequest);
        if (user.getCart() != null) {
            cartService.deleteAllCartDetail(user.getCart());
        }
        gmailService.sendEmail(user, order, delivery.getReceiver_name(), orderItems);
        crService.deleteAllByCartId(user.getCart().getId());
        return RestResponse.ok(responseStatus, responseBody);
    }
    @Transactional
    public Delivery createDelivery(OrderDTO orderDTO, Order order) {
        Delivery delivery = new Delivery();
        delivery.setUser(order.getUser());
        delivery.setOrder(order);
        delivery.setDelivery_address(orderDTO.getReceiverAddress());
        delivery.setReceiver_name(orderDTO.getReceiverName());
        delivery.setReceiver_phone(orderDTO.getDeliveryPhone());
        delivery.setDelivery_status(DeliveryStatus.PENDING);
        delivery.setDelivery_method(orderDTO.getDeliveryMethod());
        delivery.setCreated_at(Date.from(Instant.now()));
        return saveDelivery(delivery);
    }

    @Transactional
    public PromotionUser createPromotionUser(User user,Promotion promotion) {
        PromotionUser promotionUser = new PromotionUser();
        promotionUser.setCreatedAt(LocalDateTime.now());
        promotionUser.setPromotion(promotion);
        promotionUser.setUser(user);
        return promotionService.savePromotionUserUsage(promotionUser);
    }

    private Promotion loadPromotion(long promotionId) {
        if (promotionId == 0) {
            return null;
        }
        return promotionService
                .findPromotionByIdForUpdate(promotionId);
    }

    private BigDecimal calculateDiscount(
            Promotion promotion,
            User user,
            List<CheckoutLine> lines
    ) {
        if (promotion == null) {
            return BigDecimal.ZERO;
        }

        LocalDateTime now = LocalDateTime.now();
        if (!promotion.isActive()
                || promotion.getStartDate() == null
                || promotion.getEndDate() == null
                || now.isBefore(promotion.getStartDate())
                || now.isAfter(promotion.getEndDate())
                || promotion.getUsedCount() == promotion.getUsageLimit()) {
                throw invalidPromotion("Promotion isn't active,may reach a limit or out of date.");
        }


        int userLimit = Math.max(1, promotion.getUserUsageLimit());
        if (userPromoRepository.countByPromotionAndUser(promotion, user) >= userLimit) {
            throw invalidPromotion("User has already used promotion .");
        }

        if (promotion.getScope() == null || promotion.getType() == null) {
            throw invalidPromotion("Promotion type isn't exist.");
        }

        BigDecimal eligibleSubtotal = lines.stream()
                .filter(line -> isEligible(promotion, line.variant().getProduct()))
                .map(CheckoutLine::total)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (eligibleSubtotal.signum() == 0
                || eligibleSubtotal.compareTo(
                BigDecimal.valueOf(promotion.getMinOrderValue())
        ) < 0) {
            throw invalidPromotion("User cart isn't eligible to use promotion .");
        }

        BigDecimal maxDiscount = BigDecimal.valueOf(promotion.getMaxDiscount());
        BigDecimal discount = switch (promotion.getType()) {
            case PERCENTAGE -> eligibleSubtotal
                    .multiply(BigDecimal.valueOf(promotion.getDiscountValue()))
                    .movePointLeft(2)
                    .setScale(0, RoundingMode.HALF_UP)
                    .min(maxDiscount);
            case FIXED_AMOUNT -> maxDiscount;

            case FREE_SHIPPING ->
                    throw invalidPromotion("Checkout doesn't support free shipping.");
        };

        if (discount.signum() <= 0) {
            throw invalidPromotion("Doesn't fit any type of promotion.");
        }

        return discount.min(eligibleSubtotal);
    }

    private boolean isEligible(Promotion promotion, Product product) {
        return switch (promotion.getScope()) {
            case ALL -> true;

            case PRODUCT -> promotion.getPromotionProducts().stream()
                    .anyMatch(link ->
                            link.getProduct().getProductId() == product.getProductId());

            case BRAND -> product.getBrand() != null
                    && promotion.getPromotionBrands().stream()
                    .anyMatch(link ->
                            link.getBrand().getBrandId()
                                    == product.getBrand().getBrandId());

            case CATEGORY -> product.getCategory() != null
                    && promotion.getCouponCategories().stream()
                    .anyMatch(link ->
                            link.getCategory().getCategory_id()
                                    == product.getCategory().getCategory_id());

            case SUBCATEGORY -> product.getSubCategory() != null
                    && promotion.getPromotionSubCates().stream()
                    .anyMatch(link ->
                            link.getSubCategory().getId()
                                    == product.getSubCategory().getId());
        };
    }

    private ResponseStatusException invalidPromotion(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
    @Transactional
    public RestResponse<Object> handleUpdatePayment(PaymentDTO paymentDTO){
        Payment payment = findbyPaymentId(paymentDTO.getPaymentId());
        if (payment !=null) {
            payment.setPaymentMethod(paymentDTO.getPaymentMethod());
            payment.setAmount(paymentDTO.getPaymentAmount());
            payment.setPaymentDate(paymentDTO.getPaymentDate());
            payment.setTransactionId(paymentDTO.getTransactionId());
            payment.setPaymentStatus(paymentDTO.getPaymentStatus());
            payment.setCreatedAt(payment.getCreatedAt());
            savePayment(payment);
            return RestResponse.ok(200,paymentDTO);
        }
        return RestResponse.error(400,"Something went wrong!");
    }
    @Transactional
    public RestResponse<String> handleDeleteOrder(long id){
        Order order = findbyOrderId(id);
        if (order != null) {
            deleteOrder(order);
            return RestResponse.ok(204,"Delete order successfully ");
        }
        return RestResponse.error(400,"Something went wrong!");
    }
    @Transactional(rollbackFor = Exception.class)
    public RestResponse<Object> handleUpdateDelivery(
            ResDeliveryDTO resDeliveryDTO) {
        Delivery delivery = deliveryRepository
                .findByIdForUpdate(resDeliveryDTO.getDeliveryId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Delivery not found."
                ));
        DeliveryStatus currentStatus = delivery.getDelivery_status();
        DeliveryStatus newStatus = resDeliveryDTO.getDeliveryStatus();
        if (newStatus == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Delivery status is required."
            );
        }
        if (currentStatus == DeliveryStatus.CANCELLED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cancelled delivery cannot change status."
            );
        }

        if (currentStatus == DeliveryStatus.DELIVERED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Completed delivery cannot change status."
            );
        }

        if (newStatus == DeliveryStatus.CANCELLED) {

            Order order = delivery.getOrder();

            List<OrderItem> items = order.getOrderDetails()
                    .stream()
                    .sorted(Comparator.comparingLong(
                            item -> item.getProductVariant()
                                    .getVariantId()
                    ))
                    .toList();

            for (OrderItem item : items) {
                productService.increaseVariantStock(
                        item.getProductVariant().getVariantId(),
                        item.getQuantity()
                );
            }
        }
        delivery.setReceiver_name(resDeliveryDTO.getReceiverName());
        delivery.setReceiver_phone(resDeliveryDTO.getReceiverPhone());
        delivery.setDelivery_method(resDeliveryDTO.getDeliveryMethod());
        delivery.setDelivery_status(newStatus);
        delivery.setDelivery_date(resDeliveryDTO.getDeliveryDate());
        delivery.setDelivered_at(resDeliveryDTO.getDeliveredTime());
        delivery.setTracking_number(resDeliveryDTO.getTrackingNumber());
        delivery.setDelivery_fee(resDeliveryDTO.getDeliveryFee());
        delivery.setDelivery_address(resDeliveryDTO.getDeliveryAddress());
        delivery.setUpdated_at(Date.from(Instant.now()));
        saveDelivery(delivery);

        return RestResponse.ok(200, resDeliveryDTO);
    }
}
