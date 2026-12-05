package com.endlist.label;

import com.endlist.label.Label;
import com.endlist.label.LabelResponse;

public record LabelResponse(
        Long id,
        String name,
        String color
) {

    static LabelResponse from(Label label) {
        return new LabelResponse(
                label.getId(),
                label.getName(),
                label.getColor()
        );
    }
}
