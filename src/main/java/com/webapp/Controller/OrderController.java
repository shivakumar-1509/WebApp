package com.webapp.Controller;


import com.webapp.model.DTOs.OrderRequest;
import com.webapp.model.DTOs.OrderResponse;
import com.webapp.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api")
public class OrderController {

    OrderService orderService;
    @Autowired
    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/products/placeOrder")
    public ResponseEntity<OrderResponse> CreateOrder(@RequestBody OrderRequest Request) {
        OrderResponse response = orderService.placeOrder(Request);
        if (response != null) {
            return new ResponseEntity<>(response, HttpStatus.OK);
        }
        else  {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }
    @GetMapping("/products/orders")
    public ResponseEntity<?> GetOrders() {
        try {
            List<OrderResponse> response =orderService.getallOrders();
            if(response != null){
                return new ResponseEntity<>(response,HttpStatus.OK );
            }
        } catch (Exception e) {
            return new ResponseEntity<>("NO ORDERS FOUND",HttpStatus.INTERNAL_SERVER_ERROR);

        }return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
