package com.scoutreport.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateSummaryRequest {
    @NotBlank
    private String summaryText;
}
