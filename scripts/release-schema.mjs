// Both environments must expose the same REST projection. Never request records.
export const releaseSchema=Object.freeze({
  billing_test_customers:'restaurant_id,customer_id,created_at,checkout_until,checkout_fingerprint',
  billing_test_history:'event_id,restaurant_id,event_kind,occurred_at',
  booking_settings:'restaurant_id,enabled,timezone,days,lunch_start,lunch_end,dinner_start,dinner_end,capacity,duration,weekly',
  reservations:'id,restaurant_id,client_id,guest_name,service_date,service_minute,start_at,end_at,party,status,table_ids,table_label,cancelled_by,created_at',
  clients:'id,qr_code,full_name,phone,birth_date,segments,points,lunch_stamps,last_visit,created_at,restaurant_id,password,last_draw,session_version,recovery_digest,vip_email_key,wa_consent,wa_personalized,wa_language',
  items:'id,title,description,price,category,points_required,created_at,restaurant_id,takeaway_group,alcoholic,catalogue',
  merchant_email_resets:'restaurant_id,challenge,digest,version,attempts,expires_at',
  orders:'id,client_qr,client_name,item_title,price,status,created_at,restaurant_id,table_number,request_key,request_digest,fulfilment,delivery_address,estimated_at,quoted_minutes,delivery_fee,delivery_postal,delivery_revision,contains_alcohol,closed_at',
  request_windows:'bucket,starts,hits',
  restaurants:'id,name,owner_contact,staff_pin,created_at,plan,paid_until,logo,color,session_version,recovery_digest,public_whatsapp,takeaway_open,delivery_open,takeaway_minutes,delivery_minutes,delivery_fee,delivery_minimum,delivery_free,delivery_zones,delivery_revision,alcohol_zone,alcohol_start,alcohol_end,route_origin,route_limit,team_digest,team_version',
  subscription_events:'event_key,restaurant_id,plan,valid_until,received_at',
  vip_email_resets:'client_id,challenge,digest,version,attempts,expires_at',
});

export async function checkSchema(read){
  for(const [table,select] of Object.entries(releaseSchema)){
    try{
      const rows=await read(table,'GET',{select,limit:0});
      if(!Array.isArray(rows)||rows.length!==0)throw Error();
    }catch{
      // Do not leak provider messages, URLs, credentials or response bodies.
      throw Error('Schema check failed: '+table);
    }
  }
}
