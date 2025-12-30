package com.webapp.model.DTOs;

import java.math.BigDecimal;

public record   OrderItemResponse(
        String ProductName,
        int Quantity,
        BigDecimal TotalPrice

) {
}
