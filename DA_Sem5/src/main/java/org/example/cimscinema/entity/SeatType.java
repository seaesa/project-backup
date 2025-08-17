package org.example.cimscinema.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "SeatType")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SeatType {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "TypeID")
    private Integer typeId;

    @Column(name = "TypeName", nullable = false, unique = true, length = 20)
    private String typeName;

    @Column(name = "PriceMultiplier", nullable = false)
    private Double priceMultiplier;
}
