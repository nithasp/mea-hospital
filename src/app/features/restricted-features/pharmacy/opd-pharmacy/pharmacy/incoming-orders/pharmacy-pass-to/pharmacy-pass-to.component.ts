import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { OPDPharmacyCategoryEnum } from '@shared/enums/phamracy-opd.enum';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { OpdPharmacyWrapperService } from '@shared/services/local-services/wrapper/opd-pharmacy-wrapper.service';

@Component({
  selector: 'app-pharmacy-pass-to',
  templateUrl: './pharmacy-pass-to.component.html',
  styleUrls: ['./pharmacy-pass-to.component.scss']
})
export class PharmacyPassToComponent extends BaseComponent {


  constructor(
    private matDialogRef: MatDialogRef<PharmacyPassToComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: { category: string, outLetName: string, item: any },
    private opdPharmacyWrapperService: OpdPharmacyWrapperService,
    private translocoService: TranslocoService,
    private utilityService: UtilityService,
  ) {
    super()
    console.log(this.data.item)

  }


  onConfirmPassTo() {
    this.matDialogRef.close(this.data.item);
  }


  onClose() {
    this.matDialogRef.close(false);
  }


}
