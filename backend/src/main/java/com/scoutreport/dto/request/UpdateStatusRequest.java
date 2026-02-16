package com.scoutreport.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpdateStatusRequest {
    @NotBlank
    private String status;
    private String matchStatus;  // granular status like "1st_half", "halftime"
}
