import * as readline from "readline";

let customerId = 1;
let petId = 1;
let saleId = 1;

class Customer {
  constructor(
    public id: number,
    public name: string,
    public email: string,
    public phone: string
  ) {}
  getDetails(): string {
    return `Khách hàng ${this.id} - ${this.name} (${this.email}, ${this.phone})`;
  }
}

abstract class Pet {
  constructor(
    public id: number,
    public type: string,
    public price: number,
    public isAvailable: boolean = true
  ) {}
  sell(): void { this.isAvailable = false; }
  restock(): void { this.isAvailable = true; }
  abstract calculateTotalPrice(quantity: number): number;
}

class Dog extends Pet {
  constructor(price: number) { super(petId++, "Chó", price); }
  calculateTotalPrice(q: number): number { return this.price * q; }
}

class Cat extends Pet {
  constructor(price: number) { super(petId++, "Mèo", price); }
  calculateTotalPrice(q: number): number { return this.price * q; }
}

class Bird extends Pet {
  constructor(price: number) { super(petId++, "Chim", price); }
  calculateTotalPrice(q: number): number { return this.price * q; }  
}

class Sale {
  constructor(
    public saleId: number,
    public customer: Customer,
    public pet: Pet,
    public quantity: number,
    public totalPrice: number
  ) {}
  getDetails(): string {
    return `Bán ${this.saleId} - ${this.customer.name} mua ${this.quantity} ${this.pet.type}, Tổng: ${this.totalPrice}`;
  }
}

class PetShop {
  pets: Pet[] = [];
  customers: Customer[] = [];
  sales: Sale[] = [];

  addPet(pet: Pet): void { this.pets.push(pet); }

  addCustomer(name: string, email: string, phone: string): Customer {
    const c = new Customer(customerId++, name, email, phone);
    this.customers.push(c);
    return c;
  }

  sellPet(customerId: number, petId: number, quantity: number): Sale | null {
    const customer = this.findCustomerById(this.customers, customerId);
    const pet = this.pets.find(p => p.id === petId && p.isAvailable);
    if (!customer || !pet) return null;

    const total = pet.calculateTotalPrice(quantity);
    const sale = new Sale(saleId++, customer, pet, quantity, total);
    this.sales.push(sale);
    pet.sell();
    return sale;
  }

  restockPet(id: number): void {
    const idx = this.pets.findIndex(p => p.id === id);
    if (idx >= 0) this.pets[idx].restock();
  }

  listAvailablePets(): void {
    const rows = this.pets
      .filter(p => p.isAvailable) 
      .map(p => `#${p.id} - ${p.type} - ${p.price}`); 
    if (rows.length === 0) console.log("(Hết hàng)");
    else rows.forEach(line => console.log(line));
  }

  listCustomerPurchases(customerId: number): void {
    const lines = this.sales
      .filter(s => s.customer.id === customerId) 
      .map(s => s.getDetails()); 
    if (lines.length === 0) console.log("(Khách hàng chưa có giao dịch)");
    else lines.forEach(l => console.log(l));
  }

  calculateTotalRevenue(): number {
    return this.sales.reduce((sum, s) => sum + s.totalPrice, 0); 
  }

  findPetById(collection: Pet[], id: number): Pet | undefined {
    return collection.find(p => p.id === id);
  }
  findCustomerById(collection: Customer[], id: number): Customer | undefined {
    return collection.find(c => c.id === id);
  }
  findSaleById(collection: Sale[], id: number): Sale | undefined {
    return collection.find(s => s.saleId === id);
  }
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const shop = new PetShop();

function menu(): void {
  console.log(`
===== PET SHOP =====
1. Thêm khách hàng
2. Thêm thú cưng 
3. Bán thú cưng
4. Nhập lại hàng 
5. Hiển thị thú còn hàng 
6. Hiển thị giao dịch của khách 
7. Tổng doanh thu 
8. Đếm số lượng từng loại 
9. Tìm & hiển thị theo ID 
10. Hướng dẫn chăm sóc + nguồn gốc 
11. Thoát
====================`);
  rl.question("Chọn: ", (c: string) => {
    switch (c) {
      case "1":
        rl.question("Tên: ", (name: string) => {
          rl.question("Email: ", (email: string) => {
            rl.question("Phone: ", (phone: string) => {
              const cust = shop.addCustomer(name, email, phone);
              console.log("Đã thêm:", cust.getDetails());
              menu();
            });
          });
        });
        break;

      case "2":
        rl.question("Loại (Chó/Mèo/Chim): ", (t: string) => {
          rl.question("Giá: ", (pStr: string) => {
            const price = Number(pStr);
            const tLower = t.trim().toLowerCase();
            if (tLower === "chó") shop.addPet(new Dog(price));
            else if (tLower === "mèo") shop.addPet(new Cat(price));
            else shop.addPet(new Bird(price));
            console.log("Đã thêm pet!");
            menu();
          });
        });
        break;

      case "3":
        rl.question("ID khách: ", (cid: string) => {
          rl.question("ID pet: ", (pid: string) => {
            rl.question("Số lượng: ", (q: string) => {
              const sale = shop.sellPet(+cid, +pid, +q);
              console.log(sale ? sale.getDetails() : "Bán thất bại (ID sai hoặc pet hết hàng).");
              menu();
            });
          });
        });
        break;

      case "4":
        rl.question("ID pet cần restock: ", (pid: string) => {
          shop.restockPet(+pid);
          console.log("Đã restock.");
          menu();
        });
        break;

      case "5":
        shop.listAvailablePets();
        menu();
        break;

      case "6":
        rl.question("ID khách: ", (cid: string) => {
          shop.listCustomerPurchases(+cid);
          menu();
        });
        break;

      case "7":
        console.log("Tổng doanh thu:", shop.calculateTotalRevenue());
        menu();
        break;

      case "8":
        break;

      case "9":
        break;

      case "10":
        break;

      case "11":
        rl.close();
        break;

      default:
        console.log("Lựa chọn không hợp lệ.");
        menu();
    }
  });
}

menu();
