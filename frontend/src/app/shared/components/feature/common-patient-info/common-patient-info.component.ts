import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnInit,Output } from "@angular/core";
import { FormControl } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { AgeInfoComponent } from "@shared/components/wrapper/age-info/age-info.component";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";

import { CommonDatePipe } from "../../../pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { NameTranslationPipe } from "../../../pipes/name-translation.pipe";
import { TranslateDataPipe } from "../../../pipes/translate-data.pipe";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-common-patient-info",
	standalone: true,
	templateUrl: "./common-patient-info.component.html",
	styleUrls: ["./common-patient-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }],
	imports: [CommonModule, BlockInfoComponent, InputDateComponent, AgeInfoComponent, CommonDatePipe, TranslocoModule, IsEmptyPipe, NameTranslationPipe]
})
export class CommonPatientInfoComponent extends BaseComponent {
	@Input() currentVisitPatientInfo: VisitViewModel;
  @Input() isnonFormulary:boolean=false
	@Input() isCompactPatientInfo: boolean = true;
  @Input() dateAppiled :any
  @Output() isDateSelected =new EventEmitter<any>()
	public ageDisplayFormatEnum = AgeDisplayFormatEnum;
	public patientInfoDateControl = new FormControl<string | null>(null);
	public isDateFilterApplied: boolean = false;
  getPrimaryContactNumber(): string {
    const contactNumbers = this.currentVisitPatientInfo?.contactDetails?.contactNumbers || [];
    const primaryContact = contactNumbers.find(contact => contact.isPriorityContact);

    if (primaryContact) {
      return `${primaryContact.countryCode || ''} ${primaryContact.phoneNumber || ''}`;
    } else if (contactNumbers.length > 0) {
      const secondory = contactNumbers[0];
      return `${secondory.countryCode || ''} ${secondory.phoneNumber || ''}`;
    }

    return '-';
  }

  ngOnInit() {
	if(this.isnonFormulary){
  this.patientInfoDateControl.setValue(this.dateAppiled)
  }
	}
  handleSelectionChanged(data:any){
    this.isDateSelected.emit(data)
  }
}
