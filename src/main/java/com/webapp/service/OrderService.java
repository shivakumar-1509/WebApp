package com.webapp.service;


import com.webapp.Repository.OrderRepo;
import com.webapp.Repository.ProductRepository;
import com.webapp.model.DTOs.OrderItemRequest;
import com.webapp.model.DTOs.OrderItemResponse;
import com.webapp.model.DTOs.OrderRequest;
import com.webapp.model.DTOs.OrderResponse;
import com.webapp.model.Order;
import com.webapp.model.OrderItem;
import com.webapp.model.Product;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    ProductRepository product;
    OrderRepo orderRepo;
    @Autowired
    public OrderService(OrderRepo orderRepo, ProductRepository product) {
        this.orderRepo = orderRepo;
        this.product = product;
    }

//    ProductRepository product;

//    public OrderService(ProductRepository productRepository) {
//        this.product = productRepository;
//    }

    public OrderResponse placeOrder(OrderRequest request) {

        Order order = new Order();
        order.setOrderId("ORD"+UUID.randomUUID().toString().substring(0,5).toUpperCase());
        order.setDate(LocalDate.now());
        order.setCostumerName(request.CustomerName());
        order.setEmailId(request.EmailId());
        order.setStatus("Order Placed");

        List<OrderItem> orderItems = new ArrayList<>();
        for (OrderItemRequest req : request.items()) {
            Product product1 = product.findById(req.ProductId())
                    .orElseThrow(() -> new RuntimeException("Product Not Available"));
            product1.setProductQuantity(product1.getProductQuantity()-req.Quantity());
            product.save(product1);

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product1);
            orderItem.setQuantity(req.Quantity());
            orderItem.setTotalPrice(product1.getProductPrice().multiply(BigDecimal.valueOf(req.Quantity())));
            orderItems.add(orderItem);

        }
        order.setItems(orderItems);
        orderRepo.save(order);

        List<OrderItemResponse> orderItemResponses = new ArrayList<>();
        for (OrderItem orderItem : orderItems) {
            OrderItemResponse orderItemResponse = new OrderItemResponse(
                    orderItem.getProduct().getProductName(),
                    orderItem.getQuantity(),
                    orderItem.getTotalPrice()
            );
            orderItemResponses.add(orderItemResponse);
        }

        OrderResponse response = new OrderResponse(
                order.getOrderId(),
                order.getCostumerName(),
                order.getEmailId(),
                order.getStatus(),
                order.getDate(),
                orderItemResponses);
       return response;
    }

    public List<OrderResponse> getallOrders() throws Exception{

        Order order = new Order();
        List<OrderResponse> orderResponses = new ArrayList<>();

        for(Order order1 : orderRepo.findAll()){
            List <OrderItemResponse> orderItemResponses = new ArrayList<>();
            for(OrderItem orderItem : order1.getItems()){
                OrderItemResponse orderItemResponse = new OrderItemResponse(
                        orderItem.getProduct().getProductName(),
                        orderItem.getQuantity(),
                        orderItem.getTotalPrice()
                );
                orderItemResponses.add(orderItemResponse);
            }

            OrderResponse orderResponse = new OrderResponse(
                    order1.getOrderId(),
                    order1.getCostumerName(),
                    order1.getEmailId(),
                    order1.getStatus(),
                    order1.getDate(),
                    orderItemResponses
            );

            orderResponses.add(orderResponse);
        }

        return orderResponses;
    }
}
