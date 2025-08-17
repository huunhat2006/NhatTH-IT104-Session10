class Passenger {
    private static lastId = 0;
    passengerId: number;
    name: string;
    passportNumber: string;

    constructor(name: string, passportNumber: string) {
        this.passengerId = ++Passenger.lastId;
        this.name = name;
        this.passportNumber = passportNumber;
    }

    getDetails(): string {
        return `Passenger ID: ${this.passengerId}, Name: ${this.name}, Passport: ${this.passportNumber}`;
    }
}

abstract class Flight {
    flightNumber: string;
    origin: string;
    destination: string;
    departureTime: Date;
    capacity: number;
    bookedSeats: number;

    constructor(flightNumber: string, origin: string, destination: string, departureTime: Date, capacity: number, bookedSeats: number) {
        this.flightNumber = flightNumber;
        this.origin = origin;
        this.destination = destination;
        this.departureTime = departureTime;
        this.capacity = capacity;
        this.bookedSeats = bookedSeats;
    }

    bookSeat(): void {
        if (this.isFull()) {
            throw new Error(`Flight ${this.flightNumber} is already full.`);
        }
        this.bookedSeats++;
    }

    isFull(): boolean {
        return this.bookedSeats >= this.capacity;
    }

    abstract calculateBaggageFee(weight: number): number;
}

class DomesticFlight extends Flight {
    calculateBaggageFee(weightKg: number): number {
        return weightKg * 50000;
    }
}

class InternationalFlight extends Flight {
    calculateBaggageFee(weightKg: number): number {
        return weightKg * 10;
    }
}

class Booking {
    private static lastId = 0;
    bookingId: number;
    passenger: Passenger;
    flight: Flight;
    numberOfTickets: number;
    totalCost: number;

    constructor(passenger: Passenger, flight: Flight, numberOfTickets: number, baggageWeight: number) {
        this.bookingId = ++Booking.lastId;
        this.passenger = passenger;
        this.flight = flight;
        this.numberOfTickets = numberOfTickets;

        this.totalCost = flight.calculateBaggageFee(baggageWeight);
    }

    getBookingDetails(): string {
        const baggageFee = this.flight.calculateBaggageFee(20);
        const feeText = this.flight instanceof InternationalFlight
            ? `${baggageFee} USD`
            : `${baggageFee} VND`;

        return `Booking ID: ${this.bookingId}
Passenger: ${this.passenger.name}
Flight: ${this.flight.flightNumber} (${this.flight.origin} -> ${this.flight.destination})
Tickets: ${this.numberOfTickets}
Total Cost: ${this.totalCost}
Baggage Fee (20kg): ${feeText}`;
    }
}


class GenericRepository<T> {
    private items: T[] = [];

    add(item: T): void {
        this.items.push(item);
    }

    getAll(): T[] {
        return this.items;
    }

    find(predicate: (item: T) => boolean): T | undefined {
        return this.items.find(predicate);
    }

    findIndex(predicate: (item: T) => boolean): number {
        return this.items.findIndex(predicate);
    }

    remove(predicate: (item: T) => boolean): void {
        this.items = this.items.filter(item => !predicate(item));
    }
}

class AirlineManager {
    private flightRepo = new GenericRepository<Flight>();
    private passengerRepo = new GenericRepository<Passenger>();
    private bookingRepo = new GenericRepository<Booking>();

    addFlight(flight: Flight): void {
        this.flightRepo.add(flight);
    }

    addPassenger(name: string, passportNumber: string): Passenger {
        const passenger = new Passenger(name, passportNumber);
        this.passengerRepo.add(passenger);
        return passenger;
    }

    createBooking(passengerId: number, flightNumber: string, numberOfTickets: number, baggageWeight: number): Booking | null {
        const passenger = this.passengerRepo.find(p => p.passengerId === passengerId);
        const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);

        if (!passenger || !flight) {
            console.log("Passenger or flight not found.");
            return null;
        }

        for (let i = 0; i < numberOfTickets; i++) {
            if (flight.isFull()) {
                console.log("Not enough seats available.");
                return null;
            }
            flight.bookSeat();
        }

        const booking = new Booking(passenger, flight, numberOfTickets, baggageWeight);
        this.bookingRepo.add(booking);
        return booking;
    }

    cancelBooking(bookingId: number): void {
        this.bookingRepo.remove(b => b.bookingId === bookingId);
    }

    listAvailableFlights(origin: string, destination: string): void {
        const flights = this.flightRepo.getAll()
            .filter(f => f.origin === origin && f.destination === destination && !f.isFull());
        flights.forEach(f => {
            console.log(`${f.flightNumber} - ${f.origin} -> ${f.destination} - Seats left: ${f.capacity - f.bookedSeats}`);
        });
    }

    listBookingsByPassenger(passengerId: number): void {
        const bookings = this.bookingRepo.getAll()
            .filter(b => b.passenger.passengerId === passengerId);
        bookings.forEach(b => console.log(b.getBookingDetails()));
    }

    calculateTotalRevenue(): number {
        return this.bookingRepo.getAll().reduce((sum, b) => sum + b.totalCost, 0);
    }

    countFlightsByType(): void {
        const result = this.flightRepo.getAll().reduce((acc, f) => {
            const type = f instanceof DomesticFlight ? "Domestic" : "International";
            acc[type] = (acc[type] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        console.log(result);
    }

    updateFlightTime(flightNumber: string, newDepartureTime: Date): void {
        const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);
        if (flight) {
            flight.departureTime = newDepartureTime;
        }
    }

    getFlightPassengerList(flightNumber: string): void {
        const passengers = this.bookingRepo.getAll()
            .filter(b => b.flight.flightNumber === flightNumber)
            .map(b => b.passenger.name);
        console.log(`Passengers on ${flightNumber}: ${passengers.join(", ")}`);
    }
}

const manager = new AirlineManager();

function runAirlineMenu() {
    while (true) {
        const choice = prompt(
`=== HỆ THỐNG HÃNG HÀNG KHÔNG ===
1. Thêm hành khách mới
2. Thêm chuyến bay mới (Nội địa / Quốc tế)
3. Tạo giao dịch đặt vé
4. Hủy giao dịch đặt vé
5. Hiển thị chuyến bay còn trống (theo điểm đi và đến)
6. Hiển thị vé đã đặt của một hành khách
7. Tính tổng doanh thu
8. Đếm số lượng chuyến bay nội địa / quốc tế
9. Cập nhật giờ bay
10. Xem hành khách của một chuyến bay
11. Thoát chương trình
Chọn:`);

        if (choice === null || choice === "11") {
            alert("Tạm biệt!");
            break;
        }

        switch (choice) {
            case "1": {
                const name = prompt("Tên hành khách:");
                const passport = prompt("Số hộ chiếu:");
                if (name && passport) {
                    const p = manager.addPassenger(name, passport);
                    alert(`Đã thêm hành khách ID: ${p.passengerId}`);
                }
                break;
            }

            case "2": {
                const type = prompt("1. Nội địa\n2. Quốc tế\nChọn loại:");
                const flightNumber = prompt("Mã chuyến bay:");
                const origin = prompt("Điểm đi:");
                const destination = prompt("Điểm đến:");
                const capacity = parseInt(prompt("Sức chứa:") || "0");
                const bookedSeats = 0;
                const timeStr = prompt("Giờ bay (YYYY-MM-DD HH:mm):");
                const departureTime = new Date(timeStr || "");

                let flight;
                if (type === "1") {
                    flight = new DomesticFlight(flightNumber!, origin!, destination!, departureTime, capacity, bookedSeats);
                } else {
                    flight = new InternationalFlight(flightNumber!, origin!, destination!, departureTime, capacity, bookedSeats);
                }

                manager.addFlight(flight);
                alert("Đã thêm chuyến bay!");
                break;
            }

            case "3": {
                const pid = parseInt(prompt("Nhập ID hành khách:") || "0");
                const fcode = prompt("Nhập mã chuyến bay:");
                const tickets = parseInt(prompt("Số vé muốn đặt:") || "1");
                const weight = parseFloat(prompt("Khối lượng hành lý (kg):") || "0");
                const booking = manager.createBooking(pid, fcode!, tickets, weight);
                if (booking) {
                    alert("Đã đặt vé thành công!");
                }
                break;
            }

            case "4": {
                const bid = parseInt(prompt("Nhập ID giao dịch đặt vé:") || "0");
                manager.cancelBooking(bid);
                alert("Đã hủy đặt vé.");
                break;
            }

            case "5": {
                const from = prompt("Điểm đi:");
                const to = prompt("Điểm đến:");
                alert(`Các chuyến bay còn trống:\n`);
                manager.listAvailableFlights(from!, to!);
                break;
            }

            case "6": {
                const pid = parseInt(prompt("Nhập ID hành khách:") || "0");
                manager.listBookingsByPassenger(pid);
                break;
            }

            case "7": {
                const revenue = manager.calculateTotalRevenue();
                alert(`Tổng doanh thu: ${revenue}`);
                break;
            }

            case "8": {
                manager.countFlightsByType();
                break;
            }

            case "9": {
                const fcode = prompt("Nhập mã chuyến bay cần đổi giờ:");
                const newTimeStr = prompt("Giờ bay mới (YYYY-MM-DD HH:mm):");
                const newTime = new Date(newTimeStr || "");
                manager.updateFlightTime(fcode!, newTime);
                alert("Đã cập nhật giờ bay.");
                break;
            }

            case "10": {
                const fcode = prompt("Nhập mã chuyến bay:");
                manager.getFlightPassengerList(fcode!);
                break;
            }
            default:
                alert("Lựa chọn không hợp lệ!");
        }
    }
}

runAirlineMenu();
