import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'timeOnly'
})
export class TimeOnlyPipe implements PipeTransform {

  transform(value: string | any): string {
    if (!value) return '';

    const timePart = value.split(' ')[1];
    const [hour, minute, second] = timePart.split(':');
    let hours = parseInt(hour, 10);
    const minutes = parseInt(minute, 10);
        
    const formattedTime = `${this.padZero(hours)}:${this.padZero(minutes)}`;
    return formattedTime;
  }

  padZero(value: number): string {
    return value < 10 ? '0' + value : value.toString();
  }

}
