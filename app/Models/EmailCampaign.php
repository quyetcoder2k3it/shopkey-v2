<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EmailCampaign extends Model
{
    protected $fillable = ['name', 'subject', 'target_group', 'content', 'total_recipients', 'sent_count', 'status'];
}
