// seleção de elementos
const expenseForm = document.querySelector("#expense-form");
const expenseInput = document.querySelector("#expense-input");
const expenseList = document.querySelector("#expense-list");
const editForm = document.querySelector("#edit-form");
const expenseEditInput = document.querySelector("#expense-edit-input");
const cancelEditBtn = document.querySelector("#cancel-edit-btn");
const searchInput = document.querySelector("#expense-search-input");
const eraseBtn = document.querySelector("#erase-button");
const filterBtn = document.querySelector("#filter-select");

let oldInputValue;

// funções
const saveExpense = (text, paid = 0, save = 1) => {
    const expense = document.createElement("div");
    expense.classList.add("expense");

    const expenseTitle = document.createElement("h3");
    expenseTitle.innerText = text;
    expense.appendChild(expenseTitle);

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
        saveExpenseLocalStorage({ text, paid: 0 });
    }

    expenseList.appendChild(expense);

    expenseInput.value = "";
};

// esconde/exibe o formulário quando o usuário clicar no botão de editar a expense
const toggleForms = () => {
    editForm.classList.toggle("hide");
    expenseForm.classList.toggle("hide");
    expenseList.classList.toggle("hide");
};

const updateExpense = (text) => {
    const expenses = document.querySelectorAll(".expense");

    expenses.forEach((expense) => {
        let expenseTitle = expense.querySelector("h3");

        if (expenseTitle.innerText === oldInputValue) {
            expenseTitle.innerText = text;

            // local storage
            updateExpenseLocalStorage(oldInputValue, text);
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

        console.log(expenseTitle);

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

    const inputValue = expenseInput.value;

    if (inputValue) {
        saveExpense(inputValue);
    }
});

document.addEventListener("click", (e) => {
    const targetElement = e.target;
    const parentElement = targetElement.closest("div");
    let expenseTitle;

    // get expense title
    if (parentElement && parentElement.querySelector("h3")) {
        expenseTitle = parentElement.querySelector("h3").innerText || "";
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
        oldInputValue = expenseTitle;
    }
});

cancelEditBtn.addEventListener("click", (e) => {
    e.preventDefault();
    toggleForms();
});

editForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const expenseEditInputValue = expenseEditInput.value;

    if (expenseEditInputValue) {
        updateExpense(expenseEditInputValue);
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
        saveExpense(expense.text, expense.paid, 0);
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
        (expense) => expense.text != expenseText
    );
    localStorage.setItem("expenses", JSON.stringify(filteredExpenses));
};

const updateExpenseStatusLocalStorage = (expenseText) => {
    const expenses = getExpensesLocalStorage();

    expenses.map((expense) => {
        expense.text === expenseText ? (expense.paid = !expense.paid) : null;
    });

    localStorage.setItem("expenses", JSON.stringify(expenses));
};

const updateExpenseLocalStorage = (expenseOldText, expenseNewText) => {
    const expenses = getExpensesLocalStorage();

    expenses.map((expense) => {
        expense.text === expenseOldText
            ? (expense.text = expenseNewText)
            : null;
    });

    localStorage.setItem("expenses", JSON.stringify(expenses));
};

loadExpenses();
