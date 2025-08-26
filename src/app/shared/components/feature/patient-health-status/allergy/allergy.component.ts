import { of } from "rxjs";
import { finalize } from "rxjs/operators";

import {
	AfterViewInit,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TAB_LOAD_DELAY } from "@shared/constants/utility";
import { AllergyTypeEnum } from "@shared/enums/allergy-type.enum";
import { AllergyViewModel } from "@shared/models/view/patient-health-status.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";
import { PatientHealthStatusWrapperService } from "@shared/services/local-services/wrapper/patient-health-status-wrapper.service";
import { ITab } from "@ui/tabs/tab/tab.interfaces";
import { getDifferenceBetweenTwoDates,convertDateFormat } from "@shared/functions/date.functions";
import { MatDialog } from "@angular/material/dialog";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { ActivatedRoute } from "@angular/router";

@Component({
	selector: "app-allergy",
	templateUrl: "./allergy.component.html",
	styleUrls: ["./allergy.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class AllergyComponent extends BaseComponent implements AfterViewInit, OnInit, OnChanges {
	@ViewChild("drug") drugTemplate: TemplateRef<any>;
	@ViewChild("food") foodTemplate: TemplateRef<any>;
	@ViewChild("substance") substanceTemplate: TemplateRef<any>;
	@ViewChild("drugLabelTemplate") drugLabelTemplate: TemplateRef<any>;
	@ViewChild("foodLabelTemplate") foodLabelTemplate: TemplateRef<any>;
	@ViewChild("substanceLabelTemplate") substanceLabelTemplate: TemplateRef<any>;
	@Input() patientId: string;
	@Input() showHeader: boolean = true;
	@Input() isReload: boolean = false;
	@Output() editAllergyIndividual = new EventEmitter<boolean>();

	allergyTabs: ITab[] = [];
	foodData: AllergyViewModel[] = [];
	drugData: AllergyViewModel[] = [];
	substanceData: AllergyViewModel[] = [];
	allergyLoading = false;

	constructor(
		private noteAlertStateService: NoteAlertStateService,
		private patientHealthStatusWrapperService: PatientHealthStatusWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
    private route: ActivatedRoute,
	) {
		super();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (
			changes &&
			changes["patientId"] &&
			!changes["patientId"].firstChange &&
			changes["patientId"]?.currentValue !== changes["patientId"]?.previousValue
		) {
			this.patientId = changes["patientId"].currentValue;
			this.getPatientAllergyData();
		}

		if (changes && changes["isReload"] && !changes["isReload"].firstChange) {
			this.getPatientAllergyData();
		}
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.allergyTabs = [
				{ label$: of("Drug"), contentTemplate: this.drugTemplate, labelTemplate: this.drugLabelTemplate },
				{ label$: of("Food"), contentTemplate: this.foodTemplate, labelTemplate: this.foodLabelTemplate },
				{ label$: of("Substance"), contentTemplate: this.substanceTemplate, labelTemplate: this.substanceLabelTemplate }
			];
		}, TAB_LOAD_DELAY);
	}

	ngOnInit() {
		this.handleDrawerEvent();
		this.getPatientAllergyData();
    
	}

	handleDrawerEvent() {
		this.noteAlertStateService.onClickDrawerToggle$.pipe(this.pickUntil()).subscribe({
			next: response => {
				this.patientId = response.patientId;
				this.getPatientAllergyData();
			}
		});
	}

  onEditAllergyIndividual(){
		this.editAllergyIndividual.emit(true);
  }

  openDeleteModal(allergyData: AllergyViewModel, moduleName: string) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: "400px",
				data: {
					description: this.translocoService.selectTranslate(
						"delete_allergy_confirmation_msg",
						{},
						"shared"
					),
					title: this.translocoService.selectTranslate("delete_allergy", {}, "shared"),
					deleteActionCallback: () => this.onRemoveAllergyIndividual(allergyData, moduleName),
					successMsg: this.translocoService.translate("delete_allergy_success_msg", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
				}
			});
	}

  onRemoveAllergyIndividual = (allergyData: AllergyViewModel, moduleName: string) => {
    let removeId = allergyData.idInt;
    let removeIndex: number;
    if(moduleName){
      switch (moduleName) {
        case "drug":
          removeIndex = this.drugData.findIndex((drug) => drug.idInt == removeId);
          if(removeIndex != -1) this.drugData.splice(removeIndex, 1);
          break;
        case "food":
          removeIndex = this.foodData.findIndex((food) => food.idInt == removeId);
          if(removeIndex != -1) this.foodData.splice(removeIndex, 1);
          break;
        case "substance":
          removeIndex = this.substanceData.findIndex((substance) => substance.idInt == removeId);
          if(removeIndex != -1) this.substanceData.splice(removeIndex, 1);
          break;
        default:
          break;
      }
    }
    let payload = { deletedItems: [removeId], hasAllergy: true};
    payload["hasAllergy"] = this.drugData.length || this.foodData.length || this.substanceData.length ? true : false;
		return this.patientHealthStatusWrapperService.removePatientAllergy(this.patientId, payload);
	};

	getPatientAllergyData() {
		if (!this.patientId) {
			return;
		}
		this.allergyLoading = true;
		this.patientHealthStatusWrapperService
			.getPatientAllergy(this.patientId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.allergyLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.drugData = [];
					this.foodData = [];
					this.substanceData = [];
					if (!response.items?.length) return;
					response.items.map(item => {
						if (AllergyTypeEnum.DRUG === item.allergyCategory?.label) {
              const startDateFormatted = convertDateFormat(item.startDate);
              const latestDateFormatted = convertDateFormat(item.latestDate);
              item.durationValue = item.startDate && item.latestDate? getDifferenceBetweenTwoDates(startDateFormatted, latestDateFormatted, 'd') 
              : 0;
							this.drugData.push(item);
						} else if (AllergyTypeEnum.FOOD === item.allergyCategory?.label) {
							this.foodData.push(item);
						} else {
							this.substanceData.push(item);
						}
					});
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
