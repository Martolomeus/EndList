CREATE TABLE label (
                       id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                       name VARCHAR(255) NOT NULL,
                       color VARCHAR(10) NOT NULL
                           constraint ck_lbl_color check (color in ('BLUE', 'RED', 'YELLOW', 'GREEN'))
)