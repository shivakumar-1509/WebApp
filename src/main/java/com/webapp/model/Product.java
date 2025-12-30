package com.webapp.model;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.text.Format;
import java.util.Date;

@AllArgsConstructor
@NoArgsConstructor
@Data
@Entity
@Setter
@Getter
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer  productId;

    private String productName;
    private String productDescription;
    private BigDecimal productPrice;
    private String productCategory;
    private Integer productQuantity;

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "dd-mm-yyyy")
    Date productDate;

    private String ImageName;
    private String ImageType;
    @Lob
    private byte[]  image;
}
