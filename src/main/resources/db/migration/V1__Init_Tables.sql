CREATE TABLE task (
                      id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                      subject      VARCHAR(255) NOT NULL,
                      description  TEXT,
                      completed    BOOLEAN NOT NULL DEFAULT FALSE,
                      completed_at TIMESTAMPTZ
);

CREATE TABLE label (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    color VARCHAR(10) NOT NULL
        constraint ck_lbl_color check (color in ('BLUE', 'RED', 'YELLOW', 'GREEN'))
)