
var students = [];
var nextId = 1;

function getGrade(mark) {
    if (mark >= 90) return "A+";
    else if (mark >= 80) return "A";
    else if (mark >= 70) return "B";
    else if (mark >= 60) return "C";
    else if (mark >= 50) return "D";
    else return "Needs Practice";
}

function getAverage() {
    var total = 0;
    for (var i = 0; i < students.length; i++) {
        total = total + students[i].mark;
    }
    if (students.length == 0) return 0;
    return (total / students.length).toFixed(2);
}

function getHighest() {
    var highest = 0;
    for (var i = 0; i < students.length; i++) {
        if (students[i].mark > highest) {
            highest = students[i].mark;
        }
    }
    return highest;
}

function displayStudents(list) {
    var table = document.getElementById("studentTable");
    table.innerHTML = "";

    for (var i = 0; i < list.length; i++) {
        var student = list[i];
        var row = document.createElement("tr");
        var values = [student.id, student.name, student.subject, student.mark, getGrade(student.mark)];

        for (var j = 0; j < values.length; j++) {
            var cell = document.createElement("td");
            cell.textContent = values[j];
            row.appendChild(cell);
        }

        var actionCell = document.createElement("td");
        var deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.setAttribute("data-id", student.id);

        deleteButton.onclick = function() {
            var id = Number(this.getAttribute("data-id"));
            deleteStudent(id);
        };

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        table.appendChild(row);
    }
    updateSummary();
}

function updateSummary() {
    document.getElementById("count").textContent = students.length;
    document.getElementById("average").textContent = getAverage();
    document.getElementById("highest").textContent = getHighest();
}

document.getElementById("studentForm").onsubmit = function(event) {
    event.preventDefault();

    var name = document.getElementById("name").value.trim();
    var subject = document.getElementById("subject").value.trim();
    var mark = Number(document.getElementById("mark").value);

    if (name == "" || subject == "" || document.getElementById("mark").value == "" || !Number.isFinite(mark) || mark < 0 || mark > 100) {
        alert("Please enter valid student details");
        return;
    }

    var student = {
        id: nextId,
        name: name,
        subject: subject,
        mark: mark
    };

    students.push(student);
    nextId++;
    displayStudents(students);
    document.getElementById("studentForm").reset();
};

document.getElementById("search").oninput = function() {
    var searchText = this.value.trim().toLowerCase();
    var result = [];

    for (var i = 0; i < students.length; i++) {
        var name = students[i].name.toLowerCase();
        var subject = students[i].subject.toLowerCase();

        if (name.includes(searchText) || subject.includes(searchText)) {
            result.push(students[i]);
        }
    }
    displayStudents(result);
};

function deleteStudent(id) {
    students = students.filter(function(student) {
        return student.id != id;
    });
    displayStudents(students);
}

document.getElementById("exportBtn").onclick = function() {
    var jsonData = JSON.stringify(students, null, 2);
    var file = new Blob([jsonData], {type: "application/json"});
    var link = document.createElement("a");
    var url = URL.createObjectURL(file);

    link.href = url;
    link.download = "students.json";
    link.click();
    URL.revokeObjectURL(url);
};

document.getElementById("importFile").onchange = async function() {
    var file = this.files[0];

    if (file) {
        try {
            var text = await file.text();
            var data = JSON.parse(text);

            if (!Array.isArray(data)) throw new Error("Invalid data");

            for (var i = 0; i < data.length; i++) {
                if (!data[i] || !Number.isInteger(data[i].id) || data[i].id <= 0 ||
                    typeof data[i].name != "string" || data[i].name.trim() == "" ||
                    typeof data[i].subject != "string" || data[i].subject.trim() == "" ||
                    typeof data[i].mark != "number" || !Number.isFinite(data[i].mark) ||
                    data[i].mark < 0 || data[i].mark > 100) {
                    throw new Error("Invalid student");
                }

                for (var j = 0; j < i; j++) {
                    if (data[i].id == data[j].id) throw new Error("Duplicate ID");
                }
            }

            students = data;
            nextId = 1;

            for (var i = 0; i < students.length; i++) {
                if (students[i].id >= nextId) {
                    nextId = students[i].id + 1;
                }
            }

            document.getElementById("search").value = "";
            displayStudents(students);
            alert("Student records imported successfully!");

        } catch (error) {
            alert("Invalid JSON file!");
        }
    }
    this.value = "";
};

document.getElementById("resetBtn").onclick = function() {
    students = [];
    nextId = 1;
    document.getElementById("studentForm").reset();
    document.getElementById("search").value = "";
    displayStudents(students);
};

displayStudents(students);