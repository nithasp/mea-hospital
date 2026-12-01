import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { QueueSystemHttpService } from "@shared/services/local-services/http/queue-system.service";

import { MonitorForm } from "../../models/forms/monitor.form";

@Component({
	selector: "app-call-sound-setting",
	templateUrl: "./call-sound-setting.component.html",
	styleUrl: "./call-sound-setting.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "queue" }]
})
export class CallSoundSettingComponent extends BaseComponent implements OnInit {
	@Input() monitorForm: FormGroup<MonitorForm>;
	@Input() LayoutSide: "left" | "right";

	constructor(
		private router: Router,
		private fb: FormBuilder,
		private route: ActivatedRoute,
		private queueSystemHttpService: QueueSystemHttpService,
		private translocoService: TranslocoService
	) {
		super();
	}

	// eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
	ngOnInit() {}

	getFormControl(controlName: string): FormControl {
		return this.monitorForm.get(controlName) as FormControl;
	}

	getControlName(controlSuffix: string): string {
		return `${this.LayoutSide}${controlSuffix}`;
	}
}
