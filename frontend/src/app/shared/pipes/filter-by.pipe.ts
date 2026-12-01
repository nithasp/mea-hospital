import { Pipe, PipeTransform } from '@angular/core';
import { filter } from 'lodash';

@Pipe({
  name: 'filterBy',
  standalone: true
})
export class FilterByPipe implements PipeTransform {
  transform<T>(items: T[], predicate: any): T[] {
    if (!items || !predicate) {
      return items;
    }
    
    return filter(items, predicate);
  }
}
