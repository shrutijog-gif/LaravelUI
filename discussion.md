# Academic Mapping & Feedback Architecture Discussion

## Masters
- Stream
- Department
- Subject
- Program
- Courses (Coursework)
- Teachers
- Students

---

## Recommended 3-Step Mapping Flow

Using a shared **Academic Context** (`Academic Year` -> `Program` -> `Program Year` -> `Semester`):

### 1. Program–Course Mapping (Curriculum / NEP Structure)
- **Top Context Filters:** `Academic Year` + `Program` + `Program Year` (e.g. FY/SY/TY) + `Semester`
- **What is mapped:** Select `Courses` (filtered by Subject if helpful) and tag each course's role: **Major**, **Minor**, **Elective**, **AEC/SEC**, etc.
- **UI:** 4 context dropdowns at the top. Once selected, show a table/list of courses for that semester where each row has `[Course] [Major / Minor / Elective] [Remove]`, plus an `+ Add Course` button.

### 2. Course–Teacher Mapping (Teaching Allocation)
- **Top Context Filters:** `Academic Year` + `Program` + `Program Year` + `Semester` + **`Division`** (e.g., Div A, Div B)
- **Why `Division` belongs here:** Students from a specific division give feedback on their teacher, and different divisions of the same program/semester often have different teachers for the same course.
- **What is mapped:** The list of courses automatically comes from **Step 1** (only courses mapped to that Program/Year/Sem). Assign one or more **Teachers** to each course for that division.

### 3. Student–Course Mapping (Student Enrollment)
- **Top Context Filters:** `Academic Year` + `Program` + `Program Year` + `Semester` + `Division`
- **What is mapped:**
  - **Mandatory/Major courses** can be auto-assigned to all students in that Program + Division.
  - **Minor / Elective courses** can be bulk-assigned or toggled per student (checkbox matrix or multi-select).

---

## How Student Feedback Resolves Automatically
1. System knows the student's `Academic Year`, `Program`, `Year`, `Semester`, and `Division`.
2. From **Step 3**, it gets the student's enrolled **Courses**.
3. From **Step 2**, it looks up which **Teacher(s)** teach those courses in that student's **Division**.
4. The student sees **only** the exact `(Course, Teacher)` pairs they actually attend.
