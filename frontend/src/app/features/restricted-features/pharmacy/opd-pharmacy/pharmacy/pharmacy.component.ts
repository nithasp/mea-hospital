import { Component } from '@angular/core';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';

@Component({
  selector: 'app-pharmacy',
  templateUrl: './pharmacy.component.html',
  styleUrls: ['./pharmacy.component.scss'],	providers: 
  [{ provide: TRANSLOCO_SCOPE, useValue: "pharmacy" }]

})
export class PharmacyComponent {

}
