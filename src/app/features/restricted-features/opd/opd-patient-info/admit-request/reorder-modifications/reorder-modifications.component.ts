import { AfterViewInit, Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IDentalFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { finalize, of } from "rxjs";
import { getFullName } from "@shared/functions/translation.functions";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { DentalTreatmentViewModel } from "@shared/models/view/dental-treatment.view";
import _ from "lodash";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";

@Component({
  selector: 'app-reorder-modifications',
  templateUrl: './reorder-modifications.component.html',
  styleUrls: ['./reorder-modifications.component.scss']
})
export class ReorderModificationsComponent extends BaseComponent implements OnInit, AfterViewInit {
  isLoading: boolean = false;

  constructor(
		public dialogRef: MatDialogRef<ReorderModificationsComponent>,
		private translocoService: TranslocoService,
		private appointmentWrapperService: AppointmentWrapperService,
		private utilityService: UtilityService,
		private opdWrapperService: OpdWrapperService,
		private autocompleteService: AutocompleteService,
		@Inject(MAT_DIALOG_DATA)
		public dataSet: {}
	) {
		super();
	}

	ngOnInit() {}

	ngAfterViewInit() {}

	

	

}
