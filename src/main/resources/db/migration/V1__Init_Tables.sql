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
    color_hex_code VARCHAR(6) NOT NULL
)