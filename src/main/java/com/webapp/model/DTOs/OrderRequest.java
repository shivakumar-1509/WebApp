package com.webapp.model.DTOs;

import java.util.List;

public record OrderRequest(
        String CustomerName,
        String EmailId,
        List<OrderItemRequest> items){
}
