"use strict";
class Pet {
    constructor(type, price) {
        this.id = Pet.nextId++;
        this.type = type;
        this.price = price;
        this.isAvailable = true;
    }
    sell() { this.isAvailable = false; }
    restock() { this.isAvailable = true; }
}
Pet.nextId = 1;
class Dog extends Pet {
    constructor(price) { super("Dog", price); }
    calculateTotalPrice(q) { return this.price * q; }
    getSpecialCareInstructions() { return ["Dắt đi dạo hằng ngày", "Tiêm phòng định kỳ"]; }
    getOriginInfo() { return "Chó thuần chủng, trại nhân giống uy tín"; }
}
class Cat extends Pet {
    constructor(price) { super("Cat", price); }
    calculateTotalPrice(q) { return this.price * q; }
    getSpecialCareInstructions() { return ["Dọn khay cát thường xuyên", "Tiêm phòng định kỳ"]; }
    getOriginInfo() { return "Mèo nhà lai, thân thiện"; }
}
class Bird extends Pet {
    constructor(price) { super("Bird", price); }
    calculateTotalPrice(q) { return this.price * q; }
    getSpecialCareInstructions() { return ["Cho ăn hạt và trái cây", "Giữ lồng sạch sẽ"]; }
    getOriginInfo() { return "Nhập khẩu từ vùng nhiệt đới"; }
}
class Customer {
    constructor(name, email, phone) {
        this.id = Customer.nextId++;
        this.name = name;
        this.email = email;
        this.phone = phone;
    }
    getDetails() { return `ID: ${this.id}, Name: ${this.name}, Email: ${this.email}, Phone: ${this.phone}`; }
}
Customer.nextId = 1;
class Sale {
    constructor(customer, pet, quantity) {
        this.saleId = Sale.nextId++;
        this.customer = customer;
        this.pet = pet;
        this.quantity = quantity;
        this.totalPrice = pet.calculateTotalPrice(quantity);
    }
    getDetails() { return `SaleID: ${this.saleId}, Customer: ${this.customer.name}, Pet: ${this.pet.type}, Qty: ${this.quantity}, Total: ${this.totalPrice}`; }
}
Sale.nextId = 1;
class PetShop {
    constructor() {
        this.pets = [];
        this.customers = [];
        this.sales = [];
    }
    addPet(pet) { this.pets.push(pet); }
    addCustomer(name, email, phone) {
        const c = new Customer(name, email, phone);
        this.customers.push(c);
        return c;
    }
    sellPet(customerId, petId, quantity) {
        const customer = this.findCustomerById(this.customers, customerId);
        const pet = this.findPetById(this.pets, petId);
        if (customer && pet && pet.isAvailable) {
            const sale = new Sale(customer, pet, quantity);
            this.sales.push(sale);
            pet.sell();
            return sale;
        }
        return null;
    }
    restockPet(petId) {
        const pet = this.findPetById(this.pets, petId);
        if (pet)
            pet.restock();
    }
    listAvailablePets() { return this.pets.filter(p => p.isAvailable).map(p => `ID:${p.id}, Type:${p.type}, Price:${p.price}`); }
    listCustomerPurchases(customerId) { return this.sales.filter(s => s.customer.id === customerId).map(s => s.getDetails()); }
    calculateTotalRevenue() { return this.sales.reduce((sum, s) => sum + s.totalPrice, 0); }
    getPetTypeCount() {
        return this.pets.reduce((count, pet) => {
            count[pet.type] = (count[pet.type] || 0) + 1;
            return count;
        }, {});
    }
    getPetCareInstructions(petId) {
        const pet = this.findPetById(this.pets, petId);
        return pet ? pet.getSpecialCareInstructions() : [];
    }
    getPetOrigin(petId) {
        const pet = this.findPetById(this.pets, petId);
        return pet ? pet.getOriginInfo() : "";
    }
    findPetById(collection, id) { return collection.find(p => p.id === id); }
    findCustomerById(collection, id) { return collection.find(c => c.id === id); }
    findSaleById(collection, id) { return collection.find(s => s.saleId === id); }
}
const shop = new PetShop();
const c1 = shop.addCustomer("Nguyen Van A", "a@gmail.com", "0123");
const c2 = shop.addCustomer("Tran Thi B", "b@gmail.com", "0456");
const p1 = new Dog(500);
shop.addPet(p1);
const p2 = new Cat(300);
shop.addPet(p2);
const p3 = new Bird(200);
shop.addPet(p3);
const choice = process.argv[2];
switch (choice) {
    case "1":
        console.log(shop.addCustomer(process.argv[3], process.argv[4], process.argv[5]).getDetails());
        break;
    case "2":
        const type = process.argv[3];
        const price = Number(process.argv[4]);
        if (type === "Dog")
            shop.addPet(new Dog(price));
        else if (type === "Cat")
            shop.addPet(new Cat(price));
        else if (type === "Bird")
            shop.addPet(new Bird(price));
        console.log("Pet added!");
        break;
    case "3":
        const sale = shop.sellPet(Number(process.argv[3]), Number(process.argv[4]), Number(process.argv[5]));
        console.log(sale ? sale.getDetails() : "Sale failed");
        break;
    case "4":
        shop.restockPet(Number(process.argv[3]));
        console.log("Pet restocked");
        break;
    case "5":
        console.log(shop.listAvailablePets());
        break;
    case "6":
        console.log(shop.listCustomerPurchases(Number(process.argv[3])));
        break;
    case "7":
        console.log(shop.calculateTotalRevenue());
        break;
    case "8":
        console.log(shop.getPetTypeCount());
        break;
    case "9":
        console.log("Pet:", shop.findPetById(shop.pets, Number(process.argv[3])));
        console.log("Customer:", shop.findCustomerById(shop.customers, Number(process.argv[4])));
        break;
    case "10":
        console.log("Care:", shop.getPetCareInstructions(Number(process.argv[3])));
        console.log("Origin:", shop.getPetOrigin(Number(process.argv[3])));
        break;
    default:
        console.log("Invalid choice");
}
