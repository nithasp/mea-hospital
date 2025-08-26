import { Pipe, PipeTransform } from '@angular/core';
import { Observable } from 'rxjs';

@Pipe({
  name: 'tooltipMessage'
})
export class TooltipMessagePipe implements PipeTransform {
  
  transform(message: string | ((row: any) => string | Observable<string>), row: any): string {
    if (typeof message === 'function') {
      const result = (message as (row: any) => string | Observable<string>)(row);
      if (result === null || result === undefined) {
        return '';
      } else if (result instanceof Observable) {
        let tooltipMessage = '';
        result.subscribe(value => {
          tooltipMessage = value ?? '';
        });
        return tooltipMessage;
      } else {
        return result as string;
      }
    }
    return '';
  }
}
