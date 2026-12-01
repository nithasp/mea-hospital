import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, Input } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { DiagnosisTypeEnum } from "@shared/enums/diagnosis-type.enum";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { formatChipset } from "@shared/functions/utility.functions";
import { ORRequestForm } from "@shared/models/forms/or-request.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";
import { SearchShortcutComponent } from "../../search-shortcut/search-shortcut.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { StopPropagationDirective } from "@shared/directives/stop-propagation.directive";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { MedicalCodeChildViewModal } from "@shared/models/view/medical-code-child.view";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
@Component({
	selector: "app-diagnosis-doctor-note",
	templateUrl: "./diagnosis-doctor-note.component.html",
	styleUrls: ["./diagnosis-doctor-note.component.scss"],
	standalone: true,
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }],
  changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		CommonModule,
		TranslocoModule,
		BlockInfoComponent,
		CascadeSelectComponent,
		SearchShortcutComponent,
		InputTextareaComponent,
		TextBadgeComponent,
		IsEmptyPipe,
		ChipSetComponent,
    TextInfoComponent,
    StopPropagationDirective
	]
})
export class DiagnosisDoctorNoteComponent extends BaseComponent {
	@Input() ORRequestDiagnosis: FormGroup<ORRequestForm>;
  @Input() ORRequestDiagnosisData:any = {};
	public language: string = "en";
	shortcutEnum = ShortcutEnum;
	diagnosisEnum = DiagnosisTypeEnum;

  public formattedDiagnosisData: Map<string, IChipSet[]> = new Map();

	public otherDoctorParentFilters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public otherDoctorChildFilters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public principalDoctorParentFilters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public principalDoctorChildFilters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public preAdmissionDoctorParentFilters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public preAdmissionDoctorChildFilters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public principleDiagnosisParentForm = new FormControl();
	public principleDiagnosisChildForm = new FormControl();
	public preAdmissionParentForm = new FormControl();
	public preAdmissionChildForm = new FormControl();
	public otherDiagnosisParentForm = new FormControl();
	public otherDiagnosisChildForm = new FormControl();
	public isPrinciplesDiagnosisform: boolean = false;
	public isPreAdmissionForm: boolean = false;
	public isOtherDiagnosisForm: boolean = false;
	public count: number = 0;

	constructor(private sharedWrapperService: SharedWrapperService) {
		super();
	}

	public principalDiagnosisSelectionChanged(event: any) {
		if (event.value.child.length == 0) {
			this.ORRequestDiagnosis.controls.principal_diagnosis.controls.medical_code_parent.setValue(null);
		}

		let principalValue = event.data;
		this.ORRequestDiagnosis.controls.principal_diagnosis_list.setValue({
			medical_code_parent: principalValue.parent,
			medical_code_child: principalValue.child[0]
		});

    this.setFormattedData("principle", event.data.child);
	}
	public preAdmissionSelectionChanged(event: any) {
		if (event.value.child.length == 0) {
			this.ORRequestDiagnosis.controls.pre_admission_diagnosis.controls.medical_code_parent.setValue(null);
		}

		let preAdmissionValue = event.data;
		this.ORRequestDiagnosis.controls.pre_admission_diagnosis_list.setValue({
			medical_code_parent: preAdmissionValue.parent,
			medical_code_child: preAdmissionValue.child.map((childData: any) => {
				return { medical_code_child: childData };
			})
		});

    this.setFormattedData("pre_admission", event.data.child);
	}
	public otherDiagnosisSelectionChanged(event: any) {
		if (event.value.child.length == 0) {
			this.ORRequestDiagnosis.controls.other_diagnosis.controls.medical_code_parent.setValue(null);
		}

		let otherValue = event.data;
		this.ORRequestDiagnosis.controls.other_diagnosis_list.setValue({
			medical_code_parent: otherValue.parent,
			medical_code_child: otherValue.child.map((childData: any) => {
				return { medical_code_child: childData };
			})
		});

    this.setFormattedData("other", event.data.child);
	}

	public openManagePopup() {}

	public formatChildItem(row: string[]) {
		return formatChipset(row.map((item: any) => item.note) ?? []);
	}

	public principaDiagnosisParentApi = (filter: ICommonFiltersV2) => {
		return this.sharedWrapperService.getAuoCompleteMedicalCodeParent(filter);
	};

	public principalDiagnosisChildApi = (filter: ICommonFiltersV2) => {
		filter.search_in = "code_id,english_name,regional_name";

		return this.sharedWrapperService.getAuoCompleteMedicalCodeChildList(filter);
	};

	public preAdmissionComorbidityApi() {}

	public otherDiagnosisApi() {}

	public onShortcutNoteClick(note: any) {
		this.ORRequestDiagnosis.controls.pre_op_problem.setValue(note);
		this.ORRequestDiagnosis.controls.pre_op_care_note.setValue(note);
	}

	public formatKeywordData(data: MedicalCodeChildViewModal[]) {
		return data.map(row => ({ id: row.id, value: `${row.code_id} - ${row.english_name}` })) ?? [];
	}

  public setFormattedData(key: string, data: MedicalCodeChildViewModal[]) {
    if(this.formattedDiagnosisData.has(key)){
      this.formattedDiagnosisData.delete(key);
    }

    this.formattedDiagnosisData.set(key, this.formatKeywordData(data));
  }
}
