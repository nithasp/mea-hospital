import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { FormControl } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { cloneDeep } from "lodash";

@Component({
	selector: "app-lab-result-patient-condition",
	templateUrl: "./lab-result-patient-condition.component.html",
	styleUrls: ["./lab-result-patient-condition.component.scss"]
})
export class LabResultPatientConditionComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() control: FormControl = new FormControl();
	@Input() patientCondition: any[];
	@Input() isAllPatientSelected: boolean = false;
	@Input() isOtherItemsSelected: boolean = false;
	@Input() rowIndex: number;

	@Output() emitTableDataChanges: EventEmitter<{ isAllPatientSelected: boolean; isOthersSelected: boolean; rowIndex: number; }> =
		new EventEmitter<{ isAllPatientSelected: boolean; isOthersSelected: boolean; rowIndex: number; }>();

	public patientConditionList: any[];
  protected readonly commonAllPatientId: number = 0;

	ngOnInit(): void {
    if(this.patientConditionList?.length) {
      this.patientConditionChanged(this.control.value);
    }

    if(this.isAllPatientSelected) {
      this.patientConditionList = this.patientConditionList.map(row => {
        return {
          ...row,
          disabled: row.id !== this.commonAllPatientId
        };
      });
    }

    if(this.isOtherItemsSelected) {
      this.patientConditionList = this.patientConditionList.map(row => {
        return {
          ...row,
          disabled: row.id === this.commonAllPatientId
        };
      });
    }
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["patientCondition"]) {
			this.patientConditionList = cloneDeep(this.patientCondition);
      if(this.patientConditionList?.length && this.control?.value?.length) {
        const commonAllPatientData = this.patientConditionList.filter(row => this.control.value.includes(row.id));
        
        if(commonAllPatientData) this.patientConditionChanged(commonAllPatientData);
      }
		}
	}

	public patientConditionChanged(selectedData: any) {
		const commonPatientIndex = selectedData?.findIndex((row: any) => row.id === this.commonAllPatientId);
    
		const isAllSelected = commonPatientIndex > -1;
		const isOthersSelected = commonPatientIndex === -1 && selectedData.length > 0;
    const isNoneSelected = selectedData?.length === 0;

    if(isNoneSelected) {
      this.isOtherItemsSelected = false;
      this.isAllPatientSelected = false;
    } else if (isAllSelected) {
      this.control.setValue([this.commonAllPatientId]);
      this.isOtherItemsSelected = false;
    } else {
      this.isAllPatientSelected = false;
    }

		this.patientConditionList = this.patientConditionList?.map(row => {
			let isDisabled = false;

			if (isAllSelected || this.isAllPatientSelected) {
				isDisabled = row.id !== this.commonAllPatientId;
			} else {
				isDisabled = (isOthersSelected || this.isOtherItemsSelected) ? row.id === this.commonAllPatientId : false;
			}

			return {
				...row,
				disabled: isDisabled
			};
		}) ?? [];

		this.emitTableDataChanges.emit({
			isAllPatientSelected: isAllSelected,
			isOthersSelected: isOthersSelected,
      rowIndex: this.rowIndex
		});
	}
}
