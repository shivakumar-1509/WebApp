package com.webapp.model.DTOs;

public record OrderItemRequest(
        int ProductId,
        int Quantity
) {
}
