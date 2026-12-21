CREATE TABLE IF NOT EXISTS main.students (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT,
    first_name TEXT,
    last_name TEXT,
    school_id BIGINT NOT NULL REFERENCES main.schools(school_id),
    class_id BIGINT NOT NULL REFERENCES main.classes(class_id),
    status BOOLEAN,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NULL
);

CREATE INDEX IF NOT EXISTS idx_students_school_id ON main.students (school_id);
CREATE INDEX IF NOT EXISTS idx_students_class_id ON main.students (class_id);
CREATE INDEX IF NOT EXISTS idx_students_status ON main.students (status);
