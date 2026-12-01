import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { PopoverModule } from '@ui/popover/popover.module';

@Component({
  selector: 'app-price-info-view',
  standalone: true,
  imports: [CommonModule, TranslocoModule, PopoverModule, IconComponent, ButtonComponent],
  templateUrl: './price-info-view.component.html',
  styleUrls: ['./price-info-view.component.scss'],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }],

})
export class PriceInfoViewComponent {

  @Input() totalPrice : number;
  @Input() totalReimbursementPrice : number;
  @Input() totalNonReimbursementPrice: number;

}
