import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormControl } from "@angular/forms";
import { DentalTreatmentStatusEnum } from "@shared/enums/patient-order-status.enum";
import { IEnumData } from "@shared/models/interfaces/http/IEnumData";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-dental-treatment-status",
	templateUrl: "./dental-treatment-status.component.html",
	styleUrls: ["./dental-treatment-status.component.scss"]
})
export class DentalTreatmentStatusComponent implements OnInit, OnChanges {
	@Input() isEditable: boolean;
	@Input() rowId: number | null;
	@Input() rowIndex: boolean;
	@Input() statusControl: FormControl<number | null> = new FormControl();
	@Input() statusNameControl: FormControl<string | null> = new FormControl();
	@Input() statusList: Array<AutoCompleteOption<IEnumData>> = [];

	public displayStatusList: Array<AutoCompleteOption<IEnumData>> = [];

	public dentalStatusText: Map<string, string> = new Map(
		Object.entries({
			Plan: "text-accent-400",
			Order: "text-primary-400",
			Completed: "text-cyan-400"
		})
	);

	public dentalStatus: Map<string, string> = new Map(
		Object.entries({
			Plan: "accent",
			Order: "primary",
			Completed: "cyan"
		})
	);
	public dentalClassBg: Map<string, string> = new Map(
		Object.entries({
			Plan: "bg-accent-200",
			Order: "bg-primary-100",
			Completed: "bg-cyan-100"
		})
	);

	ngOnInit(): void {
    this.setAllowedStatus();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if(changes["statusList"]) {
      this.setAllowedStatus();
    }
  }

  public statusChanged(selectedValue: AutoCompleteOption<IEnumData> | AutoCompleteOption<IEnumData>[]) {
		if (selectedValue && !Array.isArray(selectedValue)) {
      this.statusNameControl.setValue(selectedValue.value as string);

      this.setAllowedStatus();
		}
	}

	private setAllowedStatus() {
		const currentStatus = this.statusNameControl.value;

    let allowedStatus: string[] = [ DentalTreatmentStatusEnum.PLAN, DentalTreatmentStatusEnum.ORDER, DentalTreatmentStatusEnum.COMPLETED ];

    switch (currentStatus) {
      case DentalTreatmentStatusEnum.PLAN:
        allowedStatus = [ DentalTreatmentStatusEnum.PLAN, DentalTreatmentStatusEnum.ORDER ];
        break;

      case DentalTreatmentStatusEnum.ORDER:
        if(!this.rowId){
          allowedStatus = [ DentalTreatmentStatusEnum.PLAN, DentalTreatmentStatusEnum.ORDER ];
        } else {
          allowedStatus = [ DentalTreatmentStatusEnum.ORDER ];
        }
        break;
        
      case DentalTreatmentStatusEnum.COMPLETED:
        //NOTE - Once billing module done, need to block completed -> order when billing is unlocked
        allowedStatus = [ DentalTreatmentStatusEnum.ORDER, DentalTreatmentStatusEnum.COMPLETED ];
        break;

      
      default:
        allowedStatus = [ DentalTreatmentStatusEnum.PLAN, DentalTreatmentStatusEnum.ORDER ];
        break;
    }

    this.displayStatusList = this.statusList?.filter(row => allowedStatus.includes(row.value as string));
	}
}
