package com.endlist.label;

import com.endlist.task.Task;
import com.endlist.task.TaskRequest;
import com.endlist.task.TaskResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class LabelService {
    private final LabelRepository repository;

    public LabelService(LabelRepository labelRepository) {
        this.repository = labelRepository;
    }

    public List<LabelResponse> findAll() {
        return repository.findAll().stream().map(LabelResponse::from).toList();
    }

    public LabelResponse create(LabelRequest labelRequest) {
        Label label = new Label();
        label.setName(labelRequest.name());
        label.setColor(labelRequest.color());
        repository.save(label);
        return LabelResponse.from(label);
    }

    public LabelResponse update(Long id, LabelRequest labelRequest) {
        Label label = getLabel(id);
        label.setName(labelRequest.name());
        label.setColor(labelRequest.color());
        repository.save(label);
        return LabelResponse.from(label);
    }

    public void delete(Long id) {
        repository.delete(getLabel(id));
    }

    private Label getLabel(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));
    }
}
