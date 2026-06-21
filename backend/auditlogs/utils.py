from .models import AuditLog

def create_audit_log(
    
    tenant,
    user = None,
    module = '',
    action = '',
    record_id = '',
    description = None

):
    AuditLog.objects.create(
        tenant = tenant,
        user = user,
        module = module,
        action = action,
        record_id = str(record_id),
        description = description
    )