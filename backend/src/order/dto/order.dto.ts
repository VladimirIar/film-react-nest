export class TicketDTO {
  film: string;
  session: string; 
  daytime: string;
  row: number;
  seat: number;
  price: number;
}


export class CreateOrderDTO {
  email: string;
  phone: string;
  tickets: TicketDTO[];
}

export class TicketResponse extends TicketDTO {
  id: string;
}