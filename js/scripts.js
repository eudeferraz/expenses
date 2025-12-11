// seleção de elementos
const expenseForm = document.querySelector("#expense-form");
const expenseNameInput = document.querySelector("#expense-name-input");
const expenseValueInput = document.querySelector("#expense-value-input");
const expenseList = document.querySelector("#expense-list");
const editForm = document.querySelector("#edit-form");
const expenseEditInput = document.querySelector("#expense-edit-input");
const expenseEditValue = document.querySelector("#expense-edit-value");
const cancelEditBtn = document.querySelector("#cancel-edit-btn");
const searchInput = document.querySelector("#expense-search-input");
const eraseBtn = document.querySelector("#erase-button");
const filterBtn = document.querySelector("#filter-select");

let oldInputName;
let oldInputValue;

// funções
const saveExpense = (name, value, paid = 0, save = 1) => {
    const expense = document.createElement("div");
    expense.classList.add("expense");

    const expenseTitle = document.createElement("h3");
    expenseTitle.innerText = name;
    expense.appendChild(expenseTitle);

    const expenseValue = document.createElement("p");
    expenseValue.innerText = value;
    expense.appendChild(expenseValue);

    const payBnt = document.createElement("button");
    payBnt.classList.add("pay-expense");
    payBnt.innerHTML = '<i class="fa-solid fa-check"></i>';
    expense.appendChild(payBnt);

    const editBtn = document.createElement("button");
    editBtn.classList.add("edit-expense");
    editBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';
    expense.appendChild(editBtn);

    const deleteBtn = document.createElement("button");
    deleteBtn.classList.add("delete-expense");
    deleteBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
    expense.appendChild(deleteBtn);

    // localstorage
    if (paid) {
        expense.classList.add("paid");
    }

    if (save) {
        saveExpenseLocalStorage({ name, value, paid: 0 });
    }

    expenseList.appendChild(expense);

    expenseNameInput.value = "";
    expenseValueInput.value = "";
};

// esconde/exibe o formulário quando o usuário clicar no botão de editar a expense
const toggleForms = () => {
    editForm.classList.toggle("hide");
    expenseForm.classList.toggle("hide");
    expenseList.classList.toggle("hide");
};

const updateExpense = (name, value) => {
    const expenses = document.querySelectorAll(".expense");

    expenses.forEach((expense) => {
        let expenseTitle = expense.querySelector("h3");
        let expenseValue = expense.querySelector("p");

        if (expenseTitle.innerText === oldInputName) {
            expenseTitle.innerText = name;

            if (expenseValue.innerText === oldInputValue) {
                expenseValue.innerText = value;
            }

            // local storage
            updateExpenseLocalStorage(oldInputName, name, oldInputValue, value);
        }
    });
};

const getSearchedExpenses = (search) => {
    const expenses = document.querySelectorAll(".expense");

    expenses.forEach((expense) => {
        const expenseTitle = expense
            .querySelector("h3")
            .innerText.toLowerCase();

        expense.style.display = "flex";

        if (!expenseTitle.includes(search)) {
            expense.style.display = "none";
        }
    });
};

const filterExpenses = (filterValue) => {
    const expenses = document.querySelectorAll(".expense");

    switch (filterValue) {
        case "all":
            expenses.forEach((expense) => (expense.style.display = "flex"));
            break;

        case "paid":
            expenses.forEach((expense) =>
                expense.classList.contains("paid")
                    ? (expense.style.display = "flex")
                    : (expense.style.display = "none")
            );
            break;

        case "pending":
            expenses.forEach((expense) =>
                !expense.classList.contains("paid")
                    ? (expense.style.display = "flex")
                    : (expense.style.display = "none")
            );
            break;

        default:
            break;
    }
};

// eventos
expenseForm.addEventListener("submit", (e) => {
    e.preventDefault(); //evita que o formulário seja enviado quando o usuário pressiona o botão

    const expenseInputNameValue = expenseNameInput.value;
    const expenseInputValue = expenseValueInput.value;

    if (expenseInputNameValue && expenseInputValue) {
        saveExpense(expenseInputNameValue, expenseInputValue);
    }
});

document.addEventListener("click", (e) => {
    const targetElement = e.target;
    const parentElement = targetElement.closest("div");
    let expenseTitle;
    let expenseValue;

    // get expense title
    if (parentElement && parentElement.querySelector("h3")) {
        expenseTitle = parentElement.querySelector("h3").innerText || "";
    }

    // get expense value
    if (parentElement && parentElement.querySelector("p")) {
        expenseValue = parentElement.querySelector("p").innerText || "";
    }

    // pay expense
    if (targetElement.classList.contains("pay-expense")) {
        parentElement.classList.toggle("paid");

        updateExpenseStatusLocalStorage(expenseTitle);
    }

    // delete expense
    if (targetElement.classList.contains("delete-expense")) {
        parentElement.remove();

        // local storage
        removeExpenseLocalStorage(expenseTitle);
    }

    // edit expense
    if (targetElement.classList.contains("edit-expense")) {
        // chama a função de esconder/exibir o formulário
        toggleForms();
        expenseEditInput.value = expenseTitle;
        oldInputName = expenseTitle;

        expenseEditValue.value = expenseValue;
        oldInputValue = expenseValue;
    }
});

cancelEditBtn.addEventListener("click", (e) => {
    e.preventDefault();
    toggleForms();
});

editForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const expenseEditInputName = expenseEditInput.value;
    const expenseEditInputValue = expenseEditValue.value;

    if (expenseEditInputName) {
        updateExpense(expenseEditInputName, expenseEditInputValue);
    }

    toggleForms();
});

searchInput.addEventListener("keyup", (e) => {
    const search = e.target.value;

    getSearchedExpenses(search);
});

eraseBtn.addEventListener("click", (e) => {
    e.preventDefault();

    searchInput.value = "";
    searchInput.dispatchEvent(new Event("keyup"));
});

filterBtn.addEventListener("change", (e) => {
    const filterValue = e.target.value;

    filterExpenses(filterValue);
});

// localstorage
const getExpensesLocalStorage = () => {
    const expenses = JSON.parse(localStorage.getItem("expenses")) || [];
    return expenses;
};

const loadExpenses = () => {
    const expenses = getExpensesLocalStorage();

    expenses.forEach((expense) => {
        saveExpense(expense.name, expense.value, expense.paid, 0);
    });
};

const saveExpenseLocalStorage = (expense) => {
    const expenses = getExpensesLocalStorage();

    expenses.push(expense);
    localStorage.setItem("expenses", JSON.stringify(expenses));
};

const removeExpenseLocalStorage = (expenseText) => {
    const expenses = getExpensesLocalStorage();

    const filteredExpenses = expenses.filter(
        (expense) => expense.name != expenseText
    );
    localStorage.setItem("expenses", JSON.stringify(filteredExpenses));
};

const updateExpenseStatusLocalStorage = (expenseText) => {
    const expenses = getExpensesLocalStorage();

    expenses.map((expense) => {
        expense.name === expenseText ? (expense.paid = !expense.paid) : null;
    });

    localStorage.setItem("expenses", JSON.stringify(expenses));
};

const updateExpenseLocalStorage = (
    expenseOldText,
    expenseNewText,
    expenseOldValue,
    expenseNewValue
) => {
    const expenses = getExpensesLocalStorage();

    expenses.map((expense) => {
        expense.name === expenseOldText
            ? (expense.name = expenseNewText)
            : null;

        expense.value === expenseOldValue
            ? (expense.value = expenseNewValue)
            : null;
    });

    localStorage.setItem("expenses", JSON.stringify(expenses));
};

loadExpenses();
