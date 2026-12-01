import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'dateOnly'
})
export class DateOnlyPipe implements PipeTransform {

  transform(value: string | any): string {
    if (!value) return value;
    
    
    const date = new Date(value);
    if (isNaN(date.getTime())) {
      const [date, time] = value.split(/[, ]+/);
      return date;
    }

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const year = date.getFullYear();
    return `${month}-${day}-${year}`;
  }

}
