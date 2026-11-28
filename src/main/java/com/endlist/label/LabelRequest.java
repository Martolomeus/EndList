package com.endlist.label;

import jakarta.validation.constraints.NotBlank;

public record LabelRequest(
        @NotBlank(message = "Name is required.")
        String name,

        @NotBlank(message = "Color Hex Code is required.")
        String colorHexCode
) { }