package com.webapp.model;


import com.webapp.model.DTOs.OrderItemResponse;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.List;

@Entity(name="orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(unique = true)
    String OrderId;
    String CostumerName;
    String EmailId;
    String Status;
    LocalDate Date;

    @OneToMany(cascade = CascadeType.ALL)
    List<OrderItem> Items;

}
