type DB={prepare:(sql:string)=>any;batch:(statements:any[])=>Promise<any[]>};

// The insert and delivery marker run in one transaction. A version-specific ID
// makes retries and overlapping scheduled invocations safe.
export async function deliverDueReminders(db:DB,at=new Date().toISOString(),userId?:string){
  const rows=(await db.prepare(`SELECT a.id,a.userId,a.reminderVersion,s.notificationPrefs
    FROM action_items a JOIN students s ON s.userId=a.userId
    WHERE a.status='scheduled' AND a.scheduledAt<=?
      AND a.reminderDeliveredVersion<a.reminderVersion
      AND CASE WHEN json_valid(s.notificationPrefs) THEN COALESCE(json_extract(s.notificationPrefs,'$.System'),1) ELSE 1 END != 0
      ${userId?'AND a.userId=?':''}
    ORDER BY a.scheduledAt LIMIT 100`).bind(...(userId?[at,userId]:[at])).all()).results||[];
  for(const row of rows){
    let preferences:any={};try{preferences=JSON.parse(row.notificationPrefs||'{}')}catch{}
    if(preferences.System===false)continue;
    const notificationId=`action-reminder:${row.id}:${row.reminderVersion}`;
    await db.batch([
      db.prepare(`INSERT OR IGNORE INTO notifications
        (id,userId,category,title,body,priority,read,createdAt)
        SELECT ?,userId,'System',?,title,'normal',0,? FROM action_items
        WHERE id=? AND status='scheduled' AND scheduledAt<=? AND reminderVersion=?
        AND reminderDeliveredVersion<reminderVersion`).bind(notificationId,JSON.stringify({en:'Your scheduled action is due',ar:'حان موعد خطوتك المجدولة'}),at,row.id,at,row.reminderVersion),
      db.prepare(`UPDATE action_items SET reminderDeliveredVersion=?
        WHERE id=? AND reminderVersion=? AND EXISTS(SELECT 1 FROM notifications WHERE id=?)`)
        .bind(row.reminderVersion,row.id,row.reminderVersion,notificationId)
    ]);
  }
}
