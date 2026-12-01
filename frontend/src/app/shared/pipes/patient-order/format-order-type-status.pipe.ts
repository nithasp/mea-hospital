import { Pipe, PipeTransform } from '@angular/core';
import { OrderTypeEnum } from '@shared/enums/ipd-order-sheet.enm';
import { Status } from '@ui/shared-resources/computed-types/status.type';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';

@Pipe({
	name: 'formatOrderTypeStatus',
	standalone: true
})
export class FormatOrderTypeStatusPipe implements PipeTransform {
	transform(status: string): Status {
		switch (status) {
			case OrderTypeEnum.CONTINUE:
				return StatusEnum.purple;
			case OrderTypeEnum.ONE_DAY:
				return StatusEnum.cyan;
			case OrderTypeEnum.STATS:
				return StatusEnum.error;
			case OrderTypeEnum.HOME_MED:
				return StatusEnum.danger;
			default:
				return StatusEnum.none;
		}
	}
}
